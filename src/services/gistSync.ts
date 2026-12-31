import type { BackupPayload } from '../types/models';
import { dataService, setSyncImportInProgress } from './dataService';
import { trNow } from '../i18n/translations';

export const GIST_SYNC_FILENAME = 'fluentpath-sync.json';
const LEGACY_GIST_FILENAME = 'english-app-sync.json';
export const GIST_SYNC_DESCRIPTION = 'FluentPath Personal English Learning Sync (Private)';
export const GITHUB_GIST_TOKEN_URL =
  'https://github.com/settings/tokens/new?scopes=gist&description=FluentPathSync';

const GITHUB_API = 'https://api.github.com';

interface GitHubGistFile {
  filename?: string;
  content?: string;
  truncated?: boolean;
  raw_url?: string;
}

interface GitHubGistResponse {
  id: string;
  public: boolean;
  description?: string;
  updated_at?: string;
  html_url?: string;
  files?: Record<string, GitHubGistFile>;
}

export interface GistPairingPayload {
  token: string;
  gistId: string;
  geminiApiKey?: string;
  geminiModel?: string;
}

export interface GistSyncResult {
  gistId: string;
  syncedAt: string;
  importedCount: number;
  payloadSizeKb: number;
  createdNewGist: boolean;
}

function buildHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
}

export function serializePairingPayload(pair: GistPairingPayload): string {
  const obj: GistPairingPayload = {
    token: pair.token.trim(),
    gistId: pair.gistId.trim()
  };
  if (pair.geminiApiKey?.trim()) {
    obj.geminiApiKey = pair.geminiApiKey.trim();
    if (pair.geminiModel?.trim()) {
      obj.geminiModel = pair.geminiModel.trim();
    }
  }
  return JSON.stringify(obj);
}

export function parsePairingPayload(raw: string): GistPairingPayload | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const obj = JSON.parse(trimmed) as Partial<GistPairingPayload>;
    if (typeof obj.token === 'string' && obj.token.trim().length >= 10) {
      return {
        token: obj.token.trim(),
        gistId: typeof obj.gistId === 'string' ? obj.gistId.trim() : '',
        geminiApiKey: typeof obj.geminiApiKey === 'string' && obj.geminiApiKey.trim() ? obj.geminiApiKey.trim() : undefined,
        geminiModel: typeof obj.geminiModel === 'string' && obj.geminiModel.trim() ? obj.geminiModel.trim() : undefined
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchGistById(token: string, gistId: string): Promise<GitHubGistResponse | null> {
  const res = await fetch(`${GITHUB_API}/gists/${encodeURIComponent(gistId)}`, {
    headers: buildHeaders(token),
    cache: 'no-store'
  });
  if (res.status === 404) return null;
  if (res.status === 401 || res.status === 403) {
    throw new Error(trNow('GitHub Token không hợp lệ hoặc thiếu quyền "gist".', 'Invalid GitHub Token or missing "gist" scope.'));
  }
  if (!res.ok) {
    throw new Error(trNow(`Không đọc được Gist (${res.status}).`, `Could not read Gist (${res.status}).`));
  }
  return (await res.json()) as GitHubGistResponse;
}

async function readGistFileContent(file: GitHubGistFile | undefined): Promise<string | null> {
  if (!file) return null;
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url, { cache: 'no-store' });
    if (!rawRes.ok) {
      throw new Error(trNow('Không tải được nội dung đầy đủ từ Gist raw_url.', 'Could not download full content from Gist raw_url.'));
    }
    return await rawRes.text();
  }
  return file.content ?? null;
}

async function findExistingSyncGist(token: string): Promise<GitHubGistResponse | null> {
  const res = await fetch(`${GITHUB_API}/gists?per_page=100`, {
    headers: buildHeaders(token),
    cache: 'no-store'
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error(trNow('GitHub Token không hợp lệ hoặc chưa cấp quyền "gist".', 'Invalid GitHub Token or missing "gist" permission.'));
  }
  if (!res.ok) {
    throw new Error(trNow(`Lỗi kết nối GitHub Gist API (${res.status}).`, `GitHub Gist API error (${res.status}).`));
  }
  const list = (await res.json()) as GitHubGistResponse[];
  const found = list.find((g) => Boolean(g.files && (g.files[GIST_SYNC_FILENAME] || g.files[LEGACY_GIST_FILENAME])));
  if (!found) return null;
  return await fetchGistById(token, found.id);
}

async function createPrivateSyncGist(token: string, contentJson: string): Promise<GitHubGistResponse> {
  const res = await fetch(`${GITHUB_API}/gists`, {
    method: 'POST',
    headers: buildHeaders(token),
    body: JSON.stringify({
      description: GIST_SYNC_DESCRIPTION,
      public: false,
      files: {
        [GIST_SYNC_FILENAME]: {
          content: contentJson
        }
      }
    })
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error(
      trNow(
        'GitHub Token không có quyền tạo Secret Gist (cần tick quyền "gist").',
        'GitHub Token cannot create a Secret Gist (enable "gist" scope).'
      )
    );
  }
  if (!res.ok) {
    throw new Error(trNow(`Không tạo được Private Gist mới (${res.status}).`, `Could not create new Private Gist (${res.status}).`));
  }
  return (await res.json()) as GitHubGistResponse;
}

async function patchSyncGist(token: string, gistId: string, contentJson: string): Promise<void> {
  const res = await fetch(`${GITHUB_API}/gists/${encodeURIComponent(gistId)}`, {
    method: 'PATCH',
    headers: buildHeaders(token),
    body: JSON.stringify({
      description: GIST_SYNC_DESCRIPTION,
      files: {
        [GIST_SYNC_FILENAME]: {
          content: contentJson
        }
      }
    })
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error(trNow('GitHub Token không có quyền cập nhật Gist.', 'GitHub Token lacks permission to update Gist.'));
  }
  if (!res.ok) {
    throw new Error(trNow(`Không cập nhật được Gist (${res.status}).`, `Could not update Gist (${res.status}).`));
  }
}

/**
 * Full Offline-First 2-Way Sync with Private GitHub Gist:
 * 1. Find or create Private Gist (`public: false`) containing `english-app-sync.json`
 * 2. Pull remote JSON & run timestamp-based Smart Merge into IndexedDB (without audio/images)
 * 3. Re-export merged lightweight JSON (with all tokens stripped) & PATCH back to Gist
 */
export async function syncWithPrivateGist(
  token: string,
  preferredGistId?: string
): Promise<GistSyncResult> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error(trNow('Chưa có GitHub Personal Access Token.', 'Missing GitHub Personal Access Token.'));
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error(
      trNow(
        'Thiết bị đang ngoại tuyến (Offline). Dữ liệu vẫn được lưu an toàn trên máy.',
        'Device is offline. Your data remains safely stored locally.'
      )
    );
  }

  let gist: GitHubGistResponse | null = null;
  let createdNewGist = false;

  if (preferredGistId?.trim()) {
    gist = await fetchGistById(cleanToken, preferredGistId.trim());
  }
  if (!gist) {
    gist = await findExistingSyncGist(cleanToken);
  }

  // Case A: First time ever — create brand new Secret Gist with current local lightweight state
  if (!gist) {
    const initialPayload = await dataService.exportBackup();
    const initialJson = JSON.stringify(initialPayload);
    gist = await createPrivateSyncGist(cleanToken, initialJson);
    createdNewGist = true;
    const syncedAt = new Date().toISOString();
    return {
      gistId: gist.id,
      syncedAt,
      importedCount: 0,
      payloadSizeKb: Math.max(1, Math.round(new Blob([initialJson]).size / 1024)),
      createdNewGist
    };
  }

  // Case B: Existing Private Gist found — pull -> Smart Merge -> push merged JSON back
  let importedCount = 0;
  const targetFile = gist.files?.[GIST_SYNC_FILENAME] ?? gist.files?.[LEGACY_GIST_FILENAME];
  const remoteText = await readGistFileContent(targetFile);
  if (remoteText && remoteText.trim()) {
    try {
      const remotePayload = JSON.parse(remoteText) as BackupPayload;
      if (remotePayload && (remotePayload.app === 'fluentpath-pwa' || remotePayload.app === 'ielts-path-pwa')) {
        setSyncImportInProgress(true);
        try {
          const res = await dataService.importBackup(remotePayload, 'merge');
          importedCount = res.importedCount;
        } finally {
          setSyncImportInProgress(false);
        }
      }
    } catch {
      // Ignore malformed/empty remote stub and overwrite with clean local backup
    }
  }

  const mergedPayload = await dataService.exportBackup();
  const mergedJson = JSON.stringify(mergedPayload);
  await patchSyncGist(cleanToken, gist.id, mergedJson);

  const syncedAt = new Date().toISOString();
  return {
    gistId: gist.id,
    syncedAt,
    importedCount,
    payloadSizeKb: Math.max(1, Math.round(new Blob([mergedJson]).size / 1024)),
    createdNewGist
  };
}
