import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { trNow } from '../i18n/translations';
import type { AppSettings, BackupPayload } from '../types/models';

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function isSupabaseConfigured(settings: Pick<AppSettings, 'supabaseUrl' | 'supabaseAnonKey'>): boolean {
  return Boolean(settings.supabaseUrl?.trim() && settings.supabaseAnonKey?.trim());
}

export function getSupabaseClient(settings: Pick<AppSettings, 'supabaseUrl' | 'supabaseAnonKey'>): SupabaseClient | null {
  const url = settings.supabaseUrl?.trim();
  const key = settings.supabaseAnonKey?.trim();
  if (!url || !key) return null;

  const combo = `${url}|${key}`;
  if (cachedClient && cachedKey === combo) return cachedClient;

  cachedClient = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });
  cachedKey = combo;
  return cachedClient;
}

export async function sendSupabaseMagicLink(settings: AppSettings, email: string): Promise<void> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error(trNow('Chưa nhập Supabase Project URL và Anon Key.', 'Missing Supabase Project URL and Anon Key.'));
  const { error } = await client.auth.signInWithOtp({
    email: email.trim(),
    options: {
      emailRedirectTo: window.location.origin + window.location.pathname
    }
  });
  if (error) throw error;
}

export async function getSupabaseUserEmail(settings: AppSettings): Promise<string | null> {
  const client = getSupabaseClient(settings);
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data.user?.email ?? null;
}

export async function signOutSupabase(settings: AppSettings): Promise<void> {
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.auth.signOut();
}

export async function pushBackupToSupabase(settings: AppSettings, payload: BackupPayload): Promise<string> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error(trNow('Chưa cấu hình Supabase.', 'Supabase is not configured.'));
  const { data: userData } = await client.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) throw new Error(trNow('Bạn chưa đăng nhập Email Magic Link.', 'You are not signed in via Email Magic Link.'));

  const updatedAt = new Date().toISOString();
  const { error } = await client
    .from('fluentpath_backups')
    .upsert({ user_id: userId, payload, updated_at: updatedAt }, { onConflict: 'user_id' });
  if (error) throw error;
  return updatedAt;
}

export async function pullBackupFromSupabase(settings: AppSettings): Promise<{
  payload: BackupPayload;
  updatedAt: string;
} | null> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error(trNow('Chưa cấu hình Supabase.', 'Supabase is not configured.'));
  const { data: userData } = await client.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) throw new Error(trNow('Bạn chưa đăng nhập Email Magic Link.', 'You are not signed in via Email Magic Link.'));

  const { data, error } = await client
    .from('fluentpath_backups')
    .select('payload, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data?.payload) return null;
  return { payload: data.payload as BackupPayload, updatedAt: data.updated_at as string };
}
