import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudDownload,
  CloudUpload,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileJson,
  FileSpreadsheet,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  Upload
} from 'lucide-react';
import { db } from '../db/database';
import { dataService } from '../services/dataService';
import {
  getSupabaseUserEmail,
  isSupabaseConfigured,
  pullBackupFromSupabase,
  pushBackupToSupabase,
  sendSupabaseMagicLink,
  signOutSupabase
} from '../services/supabaseSync';
import { GistSyncPanel } from '../components/GistSyncPanel';
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_API_KEY_URL,
  hasGeminiKey,
  testGeminiConnection
} from '../services/geminiGrader';
import { useApp } from '../context/AppContext';
import type {
  AcademicPhrase,
  BackupPayload,
  DictationLesson,
  GrammarUnit,
  MaterialSource,
  ReadingPassage,
  StageId,
  VocabCard
} from '../types/models';
import { getLocalDateString } from '../utils/shiftEngine';
import { buildBoldContextSentence } from '../utils/levelGate';
import {
  BOTANICAL_THEME_MAP,
  BOTANICAL_THEMES,
  CULTIVATION_THEME_MAP,
  CULTIVATION_THEMES,
  WARRIOR_THEME_MAP,
  WARRIOR_THEMES
} from '../utils/botanicalThemes';
import {
  RTOC_MARTIAL_HEART_GROUPS,
  RTOC_MARTIAL_HEART_TOTAL_STAGES
} from '../data/rtocMartialHeartRealms';
import { SkinModeToggle } from '../components/WarriorIllustrations';
import { APP_VERSION } from '../i18n/translations';

function parseDelimitedText(text: string): { delimiter: string; rows: string[][] } {
  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  if (lines.length === 0) return { delimiter: ',', rows: [] };

  const sample = lines[0];
  const delimiter = sample.includes('\t') ? '\t' : sample.includes(';') && !sample.includes(',') ? ';' : ',';

  const rows = lines.map((line) => {
    if (delimiter === '\t') return line.split('\t').map((c) => c.trim().replace(/^"|"$/g, ''));
    const cols: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === delimiter && !inQuotes) {
        cols.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return cols;
  });

  return { delimiter, rows };
}

const SAMPLE_JSON_TEMPLATES = {
  grammar: {
    type: 'grammar',
    items: [
      {
        id: 'cam-u1-present',
        trackId: 'en-ielts',
        stage: 2,
        requiredStage: 2,
        groupId: 'advanced',
        groupName: 'Giai đoạn 2 — Cambridge Grammar for IELTS',
        unitRange: 'Cam Unit 1',
        title: 'Present Tenses in Academic Context',
        titleVi: 'Thì hiện tại trong ngữ cảnh học thuật IELTS',
        summaryVi: 'Dùng Hiện tại đơn mô tả biểu đồ tĩnh, quy trình và lập luận Task 2.',
        formulas: ['The chart illustrates...', 'Data shows that...'],
        keyRulesVi: ['Mô tả xu hướng chung trong Task 1 khi không có năm quá khứ → dùng Present Simple.'],
        commonMistakeVi: 'Quên chia -s với chủ ngữ "The percentage of..." (số ít).',
        weakFlag: false,
        personalSentences: [],
        exercises: [
          {
            id: 'cam1-q1',
            prompt: 'The bar chart _____ the proportion of commuters using public transport.',
            type: 'choice',
            options: ['illustrate', 'illustrates', 'illustrating'],
            answer: 'illustrates',
            explanationVi: 'Chủ ngữ số ít "The bar chart" → illustrates.'
          }
        ]
      }
    ]
  },
  dictation: {
    type: 'dictation',
    items: [
      {
        id: 'dict-ielts-sample',
        trackId: 'en-ielts',
        stage: 2,
        requiredStage: 2,
        level: 'Band 6.0',
        title: 'Public Transport Investment',
        topic: 'IELTS Listening Part 4 Bridge',
        sentences: [
          'Expanding underground rail networks reduces urban traffic congestion.',
          'However, initial construction costs often exceed early government estimates.'
        ]
      }
    ]
  },
  reading: {
    type: 'reading',
    items: [
      {
        id: 'read-ielts-sample',
        trackId: 'en-ielts',
        stage: 3,
        requiredStage: 3,
        level: 'Band 7.5',
        title: 'Remote Work and Urban Productivity',
        topic: 'IELTS Academic Reading Practice',
        paragraphs: [
          'The rapid adoption of hybrid schedules has reshaped commuter patterns across major metropolitan regions.',
          'While flexible hours reduce daily transit fatigue, managers still debate how spontaneous teamwork can be preserved.'
        ],
        vocabHints: {
          metropolitan: { ipa: '/ˌmetrəˈpɒlɪtən/', meaningVi: 'thuộc đô thị lớn' }
        },
        questions: [
          {
            id: 'rs-q1',
            question: 'What benefit of flexible hours is mentioned?',
            options: ['Lower office rent', 'Reduced daily transit fatigue', 'Higher salaries'],
            answer: 'Reduced daily transit fatigue',
            explanationVi: 'Đoạn 2 nêu rõ "reduce daily transit fatigue".'
          }
        ]
      }
    ]
  },
  vocab: {
    type: 'vocab',
    items: [
      {
        id: 'en-b2-u1-consistent',
        trackId: 'en-ielts',
        requiredStage: 1,
        book: 1,
        unit: 3,
        word: 'consistent',
        pronunciation: '/kənˈsɪstənt/',
        pos: 'adj.',
        meaningVi: 'đều đặn, nhất quán',
        example: 'Consistent daily habits build strong long-term memory.',
        contextSentence: '**Consistent** daily habits build strong long-term memory.'
      }
    ]
  },
  academic: {
    type: 'academic',
    items: [
      {
        id: 'acad-sample-mitigate',
        trackId: 'en-ielts',
        requiredStage: 3,
        category: 'academic-c1c2',
        phrase: 'mitigate the adverse impact of',
        meaningVi: 'giảm nhẹ tác động bất lợi của',
        example: 'Urban trees help mitigate the adverse impact of summer heatwaves.',
        naturalNoteVi: 'Dùng tự nhiên cho chủ đề môi trường & chính sách; tránh lạm dụng idiom sáo rỗng.'
      }
    ]
  }
};

const MATERIAL_EN_MAP: Record<string, { title: string; subtitle: string }> = {
  'mat-4000-b1': {
    title: '4000 Essential English Words — Book 1',
    subtitle: 'Core A2 → B1 vocabulary pillar (built-in SRS on app)'
  },
  'mat-egu-core': {
    title: 'English Grammar in Use (4 Priority Groups)',
    subtitle: 'Core Tenses, Articles, Relative Clauses, Modals & Passive'
  },
  'mat-dol-dd': {
    title: 'DOL English & DailyDictation',
    subtitle: 'Dictation, Shadowing & short A2+ → B1 news reading'
  },
  'mat-error-log': {
    title: 'Personal Active Error Log',
    subtitle: '4-step loop: Practice → Review → Learn → 2-min Daily Recall'
  },
  'mat-4000-b2': {
    title: '4000 Essential English Words — Book 2',
    subtitle: 'Parked on Shelf — unlocks after ≥80% of Book 1'
  },
  'mat-cam-grammar': {
    title: 'Cambridge Grammar for IELTS (25 Units)',
    subtitle: 'Stage 2 Shelf — Academic grammar bridge from B1 → 6.0'
  },
  'mat-collocations': {
    title: 'English Collocations in Use (Intermediate)',
    subtitle: 'Stage 2 Shelf — Natural topic-based IELTS collocations'
  },
  'mat-study4': {
    title: 'Study4 & YouTube Method Practice Sets',
    subtitle: 'Stage 2 Shelf — Timed Listening/Reading drills by question type'
  },
  'mat-cam-tests': {
    title: 'Cambridge IELTS Practice Tests (15–19+)',
    subtitle: 'Stage 3 Shelf — Full timed tests under the 1 Test = 1 Deep Review rule'
  }
};

export const LibraryPage: React.FC = () => {
  const {
    settings,
    uiLang,
    t,
    setUiLang,
    gateState,
    levelGate,
    updateGateState,
    updateSettings,
    setActiveTrack,
    skinMode,
    isWarrior,
    isCultivation,
    setSkinMode,
    botanicalTheme,
    resolvedBotanicalTheme,
    setBotanicalTheme,
    warriorTheme,
    resolvedWarriorTheme,
    setWarriorTheme,
    cultivationTheme,
    resolvedCultivationTheme,
    setCultivationTheme,
    motionEnabled,
    setMotionEnabled,
    showToast
  } = useApp();

  const location = useLocation();
  const materials = useLiveQuery(() => db.materialSources.toArray(), [], [] as MaterialSource[]);

  // Gemini AI Grader local settings (strictly localStorage only, never synced to GitHub Gist)
  const [geminiKeyInput, setGeminiKeyInput] = useState(settings.geminiApiKey ?? '');
  const [geminiModelInput, setGeminiModelInput] = useState(settings.geminiModel || DEFAULT_GEMINI_MODEL);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [geminiTesting, setGeminiTesting] = useState(false);
  const [geminiTestStatus, setGeminiTestStatus] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    setGeminiKeyInput(settings.geminiApiKey ?? '');
  }, [settings.geminiApiKey]);

  useEffect(() => {
    setGeminiModelInput(settings.geminiModel || DEFAULT_GEMINI_MODEL);
  }, [settings.geminiModel]);

  useEffect(() => {
    const wantsGemini =
      location.hash === '#gemini-settings' || new URLSearchParams(location.search).get('section') === 'gemini';
    if (wantsGemini) {
      const el = document.getElementById('gemini-settings');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash, location.search]);

  const handleSaveGeminiConfig = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleanKey = geminiKeyInput.trim();
    const cleanModel = geminiModelInput.trim() || DEFAULT_GEMINI_MODEL;
    setGeminiModelInput(cleanModel);
    updateSettings({
      geminiApiKey: cleanKey || undefined,
      geminiModel: cleanModel
    });
    setGeminiTestStatus(null);
    showToast(
      cleanKey
        ? t(`Đã lưu Gemini API Key & model ${cleanModel} cục bộ trên máy này!`, `Saved Gemini API Key & ${cleanModel} locally!`)
        : t('Đã xóa Gemini API Key khỏi thiết bị này.', 'Removed Gemini API Key from this device.'),
      'sage'
    );
  };

  const handleTestGeminiConnection = async () => {
    const cleanKey = geminiKeyInput.trim();
    const cleanModel = geminiModelInput.trim() || DEFAULT_GEMINI_MODEL;
    if (!cleanKey) {
      setGeminiTestStatus({ ok: false, message: t('Hãy dán Gemini API Key trước khi kiểm tra.', 'Please enter a Gemini API Key first.') });
      return;
    }
    // Persist immediately so the key is never lost even if user navigates away or test times out
    updateSettings({ geminiApiKey: cleanKey, geminiModel: cleanModel });
    setGeminiTesting(true);
    setGeminiTestStatus(null);
    try {
      const msg = await testGeminiConnection(cleanKey, cleanModel);
      setGeminiTestStatus({ ok: true, message: msg });
      showToast(msg, 'sage');
    } catch (err) {
      const msg = (err as Error).message || t('Không thể kết nối tới Gemini API.', 'Could not connect to Gemini API.');
      setGeminiTestStatus({ ok: false, message: msg });
      showToast(msg, 'coral');
    } finally {
      setGeminiTesting(false);
    }
  };

  const handleClearGeminiKey = () => {
    setGeminiKeyInput('');
    setGeminiTestStatus(null);
    updateSettings({ geminiApiKey: undefined });
    showToast(t('Đã gỡ Gemini API Key khỏi máy này.', 'Cleared Gemini API Key on this device.'), 'blush');
  };

  // 80/20 Material Guardrail warning
  const [guardrailWarn, setGuardrailWarn] = useState<string | null>(null);

  // CSV/TSV Importer state (now supports contextSentence column!)
  const [rawDelimited, setRawDelimited] = useState('');
  const [hasHeader, setHasHeader] = useState(true);
  const [targetBook, setTargetBook] = useState(1);
  const [defaultUnit, setDefaultUnit] = useState(3);
  const [targetStage, setTargetStage] = useState<StageId>(1);
  const [colWord, setColWord] = useState(0);
  const [colMeaning, setColMeaning] = useState(1);
  const [colIpa, setColIpa] = useState(2);
  const [colExample, setColExample] = useState(3);
  const [colUnit, setColUnit] = useState(-1);

  // JSON Content Importer state
  const [jsonType, setJsonType] = useState<'grammar' | 'dictation' | 'reading' | 'vocab' | 'academic'>('grammar');
  const [jsonText, setJsonText] = useState('');
  const [jsonValidation, setJsonValidation] = useState<{ ok: boolean; message: string } | null>(null);

  // Backup import mode
  const [backupMode, setBackupMode] = useState<'merge' | 'replace'>('merge');

  // Collapsible secondary warm/non-blue theme variants drawer in Settings
  const [variantsOpen, setVariantsOpen] = useState(false);

  // Collapsible manual LevelGate override drawer (tucked cleanly in Settings)
  const [overrideOpen, setOverrideOpen] = useState(false);

  // Optional Supabase Cloud Sync state (zero-error offline-first when unconfigured)
  const [sbUrl, setSbUrl] = useState(settings.supabaseUrl ?? '');
  const [sbKey, setSbKey] = useState(settings.supabaseAnonKey ?? '');
  const [sbEmail, setSbEmail] = useState('');
  const [sbUserEmail, setSbUserEmail] = useState<string | null>(null);
  const [sbBusy, setSbBusy] = useState(false);
  const [sbSqlOpen, setSbSqlOpen] = useState(false);

  // Collapsible optional Supabase drawer (secondary to Private GitHub Gist + QR)
  const [supabaseDrawerOpen, setSupabaseDrawerOpen] = useState(false);

  const supabaseReady = isSupabaseConfigured({ supabaseUrl: sbUrl, supabaseAnonKey: sbKey });

  useEffect(() => {
    if (!isSupabaseConfigured(settings)) {
      setSbUserEmail(null);
      return;
    }
    getSupabaseUserEmail(settings)
      .then((em) => setSbUserEmail(em))
      .catch(() => setSbUserEmail(null));
  }, [settings.supabaseUrl, settings.supabaseAnonKey]);

  const handleSaveSupabaseConfig = () => {
    updateSettings({ supabaseUrl: sbUrl.trim(), supabaseAnonKey: sbKey.trim() });
    showToast(
      sbUrl.trim() && sbKey.trim()
        ? t('Đã lưu cấu hình Supabase Cloud Sync!', 'Saved Supabase Cloud Sync config!')
        : t('Đã tắt cấu hình Supabase (app chạy 100% cục bộ).', 'Cleared Supabase config (100% local mode).'),
      'sage'
    );
  };

  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sbEmail.trim()) return;
    setSbBusy(true);
    try {
      const merged = { ...settings, supabaseUrl: sbUrl.trim(), supabaseAnonKey: sbKey.trim() };
      updateSettings({ supabaseUrl: sbUrl.trim(), supabaseAnonKey: sbKey.trim() });
      await sendSupabaseMagicLink(merged, sbEmail.trim());
      showToast(
        t(
          'Đã gửi Email Magic Link! Mở hộp thư và bấm vào link trên máy này để đăng nhập.',
          'Magic Link sent! Open your inbox and tap the link on this device to sign in.'
        ),
        'sage'
      );
    } catch (err) {
      showToast(t(`Lỗi gửi Magic Link: ${(err as Error).message}`, `Magic Link error: ${(err as Error).message}`), 'coral');
    } finally {
      setSbBusy(false);
    }
  };

  const handleCloudPush = async () => {
    setSbBusy(true);
    try {
      const payload = await dataService.exportBackup();
      const updatedAt = await pushBackupToSupabase(settings, payload);
      updateSettings({ lastCloudSyncAt: updatedAt, lastBackupAt: updatedAt });
      showToast(t('Đã đẩy toàn bộ tiến độ lên Supabase Cloud thành công!', 'Pushed full progress to Supabase Cloud!'), 'sage');
    } catch (err) {
      showToast(t(`Lỗi Push Cloud: ${(err as Error).message}`, `Cloud Push error: ${(err as Error).message}`), 'coral');
    } finally {
      setSbBusy(false);
    }
  };

  const handleCloudPull = async () => {
    setSbBusy(true);
    try {
      const remote = await pullBackupFromSupabase(settings);
      if (!remote) {
        showToast(
          t('Chưa có bản sao lưu nào trên Cloud cho tài khoản này.', 'No cloud backup found for this account yet.'),
          'blush'
        );
        return;
      }
      const res = await dataService.importBackup(remote.payload, 'merge');
      const reloaded = dataService.loadSettings();
      updateSettings({ ...reloaded, lastCloudSyncAt: remote.updatedAt });
      showToast(
        t(
          `Đã kéo & gộp thông minh ${res.importedCount} bản ghi từ Supabase Cloud!`,
          `Pulled & smart-merged ${res.importedCount} records from Supabase Cloud!`
        ),
        'sage'
      );
    } catch (err) {
      showToast(t(`Lỗi Pull Cloud: ${(err as Error).message}`, `Cloud Pull error: ${(err as Error).message}`), 'coral');
    } finally {
      setSbBusy(false);
    }
  };

  const activeMaterials = useMemo(() => materials.filter((m) => m.status === 'active'), [materials]);
  const shelfMaterials = useMemo(() => materials.filter((m) => m.status === 'shelf'), [materials]);

  const getMaterialLabel = (item: MaterialSource) => {
    if (uiLang === 'en' && MATERIAL_EN_MAP[item.id]) {
      return MATERIAL_EN_MAP[item.id];
    }
    return { title: item.title, subtitle: item.subtitle };
  };

  const handleToggleMaterial = async (item: MaterialSource) => {
    setGuardrailWarn(null);
    const label = getMaterialLabel(item);
    if (item.status === 'active') {
      await db.materialSources.update(item.id, { status: 'shelf' });
      showToast(t(`Đã đưa "${label.title}" về kệ chờ (Shelf)`, `Moved "${label.title}" to Shelf`), 'sage');
      return;
    }

    // 80/20 Guardrail: Stage 1 max 4 active materials at once
    if (levelGate.highestUnlockedStage === 1 && activeMaterials.length >= 4) {
      setGuardrailWarn(
        t(
          `Lan can 80/20 (Stage 1): Bạn đang có đủ 4/4 nguồn chính hoạt động. Mở quá nhiều sách song song dễ gây phân tâm và quá tải. Hãy cất 1 nguồn về Kệ chờ trước khi mở "${label.title}".`,
          `80/20 Guardrail (Stage 1): You already have 4/4 active core sources. Shelve one source before activating "${label.title}" to stay focused.`
        )
      );
      return;
    }

    if (item.requiredStage > levelGate.highestUnlockedStage) {
      setGuardrailWarn(
        t(
          `"${label.title}" thuộc Stage ${item.requiredStage} (đang khóa bảo vệ). Hoàn thành mốc trình độ hiện tại hoặc dùng mục Override thủ công bên dưới nếu bạn đã tự lên trình.`,
          `"${label.title}" belongs to Stage ${item.requiredStage} (stage-locked). Complete your current milestone or use Manual Override below.`
        )
      );
      return;
    }

    await db.materialSources.update(item.id, { status: 'active' });
    showToast(t(`Đã kích hoạt nguồn "${label.title}"`, `Activated "${label.title}"`), 'sage');
  };

  const parsedCsv = useMemo(() => parseDelimitedText(rawDelimited), [rawDelimited]);
  const previewRows = useMemo(() => {
    const dataRows = hasHeader ? parsedCsv.rows.slice(1) : parsedCsv.rows;
    return dataRows.slice(0, 5);
  }, [parsedCsv.rows, hasHeader]);

  const maxColumns = useMemo(() => {
    return parsedCsv.rows.reduce((max, r) => Math.max(max, r.length), 0);
  }, [parsedCsv.rows]);

  const handleCsvFileUpload = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    setRawDelimited(text);
    showToast(t(`Đã đọc file "${file.name}"`, `Loaded "${file.name}"`), 'sage');
  };

  const handleImportVocab = async () => {
    const dataRows = hasHeader ? parsedCsv.rows.slice(1) : parsedCsv.rows;
    if (dataRows.length === 0) return;

    const today = getLocalDateString();
    const now = new Date().toISOString();
    const cards: VocabCard[] = [];

    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i];
      const word = row[colWord]?.trim();
      const meaning = row[colMeaning]?.trim();
      if (!word || !meaning) continue;

      const ipa = colIpa >= 0 ? row[colIpa]?.trim() || '' : '';
      const example = colExample >= 0 ? row[colExample]?.trim() || '' : '';
      const rawUnit = colUnit >= 0 ? row[colUnit]?.trim() : '';
      const parsedUnit = rawUnit ? Number(rawUnit.replace(/\D/g, '')) || defaultUnit : defaultUnit;

      const regex = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      const clozeSentence =
        example && regex.test(example)
          ? example.replace(regex, '_____')
          : `Use the word (${meaning}): _____`;

      cards.push({
        id: `${settings.activeTrack}-b${targetBook}-u${parsedUnit}-${word.toLowerCase().replace(/\s+/g, '-')}-${i}`,
        trackId: settings.activeTrack,
        requiredStage: targetStage,
        book: targetBook,
        unit: parsedUnit,
        word,
        pronunciation: ipa,
        pos: 'word',
        meaningVi: meaning,
        example: example || `Example with "${word}".`,
        contextSentence: example ? buildBoldContextSentence(example, word) : undefined,
        clozeSentence,
        clozeAnswer: word,
        tags: [`Book-${targetBook}`, `Unit-${parsedUnit}`, 'Imported'],
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        dueDate: today,
        lapses: 0,
        suspended: false,
        isNew: true,
        createdAt: now
      });
    }

    if (cards.length === 0) {
      showToast(
        t(
          'Không tìm thấy dòng hợp lệ. Kiểm tra lại thứ tự cột Mặt trước / Mặt sau.',
          'No valid rows found. Check your Front / Back column mapping.'
        ),
        'coral'
      );
      return;
    }

    await db.vocabCards.bulkPut(cards);
    setRawDelimited('');
    showToast(
      t(
        `Đã nạp thành công ${cards.length} thẻ từ vựng vào Book ${targetBook}!`,
        `Imported ${cards.length} vocabulary cards into Book ${targetBook}!`
      ),
      'sage'
    );
  };

  const downloadSampleJson = () => {
    const sample = SAMPLE_JSON_TEMPLATES[jsonType];
    const blob = new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mau-${jsonType}-level-gated.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const validateJsonInput = (): { ok: boolean; parsed?: { type: string; items: unknown[] }; message: string } => {
    try {
      const obj = JSON.parse(jsonText) as { type?: string; items?: unknown[] };
      if (!obj || !Array.isArray(obj.items) || obj.items.length === 0) {
        return {
          ok: false,
          message: t(
            'JSON phải có dạng { "type": "grammar|dictation|reading|vocab|academic", "items": [...] } và không rỗng.',
            'JSON must have the shape { "type": "grammar|dictation|reading|vocab|academic", "items": [...] } and be non-empty.'
          )
        };
      }
      const targetType = obj.type || jsonType;
      if (!['grammar', 'dictation', 'reading', 'vocab', 'academic'].includes(targetType)) {
        return {
          ok: false,
          message: t(
            'Trường "type" phải là grammar, dictation, reading, vocab hoặc academic.',
            'Field "type" must be grammar, dictation, reading, vocab, or academic.'
          )
        };
      }
      return {
        ok: true,
        parsed: { type: targetType, items: obj.items },
        message: t(
          `Hợp lệ! Sẵn sàng nạp ${obj.items.length} mục (${targetType}, hỗ trợ requiredStage & contextSentence).`,
          `Valid! Ready to import ${obj.items.length} items (${targetType}, supports requiredStage & contextSentence).`
        )
      };
    } catch (err) {
      return {
        ok: false,
        message: t(`Lỗi cú pháp JSON: ${(err as Error).message}`, `JSON syntax error: ${(err as Error).message}`)
      };
    }
  };

  const handleImportJsonContent = async () => {
    const check = validateJsonInput();
    setJsonValidation({ ok: check.ok, message: check.message });
    if (!check.ok || !check.parsed) return;

    const now = new Date().toISOString();
    const today = getLocalDateString();

    if (check.parsed.type === 'grammar') {
      const items = (check.parsed.items as Partial<GrammarUnit>[]).map((u, i) => ({
        id: u.id || `gram-custom-${Date.now()}-${i}`,
        trackId: u.trackId || settings.activeTrack,
        stage: u.stage || u.requiredStage || 2,
        requiredStage: u.requiredStage || u.stage || 2,
        groupId: u.groupId || 'advanced',
        groupName: u.groupName || 'Nội dung mở rộng',
        unitRange: u.unitRange || `Custom ${i + 1}`,
        title: u.title || 'Untitled Unit',
        titleVi: u.titleVi || '',
        summaryVi: u.summaryVi || '',
        formulas: u.formulas || [],
        keyRulesVi: u.keyRulesVi || [],
        commonMistakeVi: u.commonMistakeVi || '',
        exercises: u.exercises || [],
        weakFlag: Boolean(u.weakFlag),
        personalSentences: u.personalSentences || []
      }));
      await db.grammarUnits.bulkPut(items);
    } else if (check.parsed.type === 'dictation') {
      const items = (check.parsed.items as Partial<DictationLesson>[]).map((d, i) => ({
        id: d.id || `dict-json-${Date.now()}-${i}`,
        trackId: d.trackId || settings.activeTrack,
        stage: d.stage || d.requiredStage || 2,
        requiredStage: d.requiredStage || d.stage || 2,
        level: d.level || 'Band 6.0',
        title: d.title || 'Untitled Dictation',
        topic: d.topic || 'Tự nạp JSON',
        sentences: d.sentences || [],
        createdAt: d.createdAt || now
      }));
      await db.dictationLessons.bulkPut(items);
    } else if (check.parsed.type === 'reading') {
      const items = (check.parsed.items as Partial<ReadingPassage>[]).map((r, i) => ({
        id: r.id || `read-json-${Date.now()}-${i}`,
        trackId: r.trackId || settings.activeTrack,
        stage: r.stage || r.requiredStage || 3,
        requiredStage: r.requiredStage || r.stage || 3,
        level: r.level || 'Band 7.5',
        title: r.title || 'Untitled Passage',
        topic: r.topic || 'Tự nạp JSON',
        paragraphs: r.paragraphs || [],
        questions: r.questions || [],
        vocabHints: r.vocabHints || {},
        createdAt: r.createdAt || now
      }));
      await db.readingPassages.bulkPut(items);
    } else if (check.parsed.type === 'vocab') {
      const items = (check.parsed.items as Partial<VocabCard>[]).map((v, i) => {
        const word = v.word || `word-${i}`;
        const example = v.example || (v.contextSentence ? v.contextSentence.replace(/\*\*/g, '') : '');
        return {
          id: v.id || `vocab-json-${Date.now()}-${i}`,
          trackId: v.trackId || settings.activeTrack,
          requiredStage: v.requiredStage || 1,
          book: v.book || 1,
          unit: v.unit || 1,
          word,
          pronunciation: v.pronunciation || '',
          pos: v.pos || 'word',
          meaningVi: v.meaningVi || '',
          example,
          contextSentence: v.contextSentence || (example ? buildBoldContextSentence(example, word) : undefined),
          clozeSentence: v.clozeSentence || example.replace(new RegExp(`\\b${word}\\b`, 'i'), '_____'),
          clozeAnswer: v.clozeAnswer || word,
          tags: v.tags || ['JSON-Import'],
          easeFactor: 2.5,
          interval: 0,
          repetitions: 0,
          dueDate: today,
          lapses: 0,
          suspended: false,
          isNew: true,
          createdAt: now
        };
      });
      await db.vocabCards.bulkPut(items);
    } else if (check.parsed.type === 'academic') {
      const items = (check.parsed.items as Partial<AcademicPhrase>[]).map((p, i) => ({
        id: p.id || `acad-json-${Date.now()}-${i}`,
        trackId: p.trackId || settings.activeTrack,
        requiredStage: (p.requiredStage === 2 ? 2 : 3) as 2 | 3,
        category: p.category || (p.requiredStage === 2 ? 'collocation' : 'academic-c1c2'),
        phrase: p.phrase || '',
        meaningVi: p.meaningVi || '',
        example: p.example || '',
        naturalNoteVi: p.naturalNoteVi || 'Dùng tự nhiên, tránh nhồi nhét idiom gượng ép.',
        usageCount: p.usageCount ?? 0,
        createdAt: now
      }));
      await db.academicPhrases.bulkPut(items);
    }

    setJsonText('');
    showToast(
      t(`Đã nạp ${check.parsed.items.length} mục nội dung mới!`, `Imported ${check.parsed.items.length} new content items!`),
      'sage'
    );
  };

  const handleExportBackup = async () => {
    const payload = await dataService.exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fluentpath-backup-${getLocalDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    updateSettings({ lastBackupAt: payload.exportedAt });
    showToast(
      t(
        'Đã xuất tệp sao lưu .json v2 (bao gồm trạng thái LevelGate & ReviewCycleLogs)',
        'Exported .json v2 backup (includes LevelGate & ReviewCycleLogs)'
      ),
      'sage'
    );
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as BackupPayload;
      const res = await dataService.importBackup(payload, backupMode);
      const reloaded = dataService.loadSettings();
      updateSettings(reloaded);
      showToast(
        t(
          `Đã ${backupMode === 'merge' ? 'gộp thông minh' : 'khôi phục'} ${res.importedCount} bản ghi dữ liệu!`,
          `${backupMode === 'merge' ? 'Smart-merged' : 'Restored'} ${res.importedCount} records!`
        ),
        'sage'
      );
    } catch (err) {
      showToast(t(`Không nhập được bản sao lưu: ${(err as Error).message}`, `Backup import failed: ${(err as Error).message}`), 'coral');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted">
          {t(
            'Lan can 80/20, nạp từ vựng Anki/CSV, mở rộng bài theo cấp độ và sao lưu PC ↔ Android',
            '80/20 guardrail, Anki/CSV & JSON importers, PC ↔ Android backup, and preferences'
          )}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">
          {t('Kho nội dung & Sao lưu', 'Library & Backup')}
        </h1>
      </div>

      {/* 1. Lan can 80/20 (Lean Material Guardrail) */}
      <section className="card p-5 space-y-4 border-sage-border">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-sage" />
              {t('Lan can 80/20 — Kiểm soát nguồn học đang mở', '80/20 Lean Material Guardrail')}
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {t(
                'Ở Stage 1, chỉ giữ tối đa 4 nguồn chính (Active) song song để tránh học lan man; các sách khác đặt gọn trên Kệ chờ (Shelf / Locked).',
                'At Stage 1, keep at most 4 Active study sources in parallel to avoid overwhelm; keep extra books parked on the Shelf.'
              )}
            </p>
          </div>
          <span
            className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-full border ${
              activeMaterials.length <= 4
                ? 'bg-sage-soft border-sage-border text-sage'
                : 'bg-coral-soft border-coral-border text-coral'
            }`}
          >
            {t('Đang mở', 'Active')}: {activeMaterials.length}/4
          </span>
        </div>

        {guardrailWarn && (
          <div className="rounded-xl bg-coral-soft border border-coral-border px-3.5 py-2.5 text-xs text-coral flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{guardrailWarn}</span>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs font-semibold text-sage">{t('Đang học chính (Active)', 'Active Sources')}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activeMaterials.map((m) => {
              const label = getMaterialLabel(m);
              return (
                <div key={m.id} className="rounded-xl bg-sage-soft/45 border border-sage-border p-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink truncate">{label.title}</div>
                    <p className="text-[11px] text-muted mt-0.5">{label.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleMaterial(m)}
                    className="shrink-0 text-[11px] px-2 py-1 rounded-lg bg-surface border border-line text-muted hover:text-coral"
                  >
                    {t('Cất kệ', 'Shelve')}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-line">
          <div className="text-xs font-semibold text-muted">{t('Kệ chờ / Khóa theo cấp độ (Shelf / Locked)', 'Shelf / Stage-Locked')}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {shelfMaterials.map((m) => {
              const stageLocked = m.requiredStage > levelGate.highestUnlockedStage;
              const label = getMaterialLabel(m);
              return (
                <div key={m.id} className="rounded-xl bg-subtle/75 border border-line p-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {stageLocked && <Lock className="w-3 h-3 text-coral shrink-0" />}
                      <span className="text-xs font-semibold text-ink truncate">{label.title}</span>
                    </div>
                    <p className="text-[11px] text-muted mt-0.5">{label.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleMaterial(m)}
                    className="shrink-0 text-[11px] px-2 py-1 rounded-lg bg-surface border border-line text-muted hover:text-sage"
                  >
                    {stageLocked ? `${t('Chặng', 'Stage')} ${m.requiredStage}` : t('Kích hoạt', 'Activate')}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2A. Private GitHub Gist Sync + Local QR Code Pairing (Recommended PC <-> Android) */}
      <GistSyncPanel />

      {/* 2A-bis. Chấm bài AI trực tiếp (Gemini API — miễn phí, lưu cục bộ) */}
      <section id="gemini-settings" className="card p-5 space-y-4 border-sage-border scroll-mt-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sage" />
              {t('Chấm bài AI (Gemini)', 'AI Grader (Gemini API)')}
            </h2>
            <p className="text-xs text-muted mt-0.5 leading-relaxed">
              {t(
                'Chấm trực tiếp Grammar, Writing (kèm ảnh biểu đồ Task 1), Speaking/IPA (nghe Audio thật), Sổ lỗi sai, Dictation và Idea Bank theo đúng Stage hiện tại + đính kèm điểm yếu cá nhân.',
                'Grade Grammar, Writing (with Task 1 chart images), Speaking/IPA (real audio), Error Log, Dictation, and Idea Bank directly using your free Gemini API key.'
              )}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-display font-bold px-3 py-1 rounded-full border shrink-0 ${
              hasGeminiKey(settings.geminiApiKey)
                ? 'bg-sage-soft border-sage-border text-sage'
                : 'bg-subtle border-line text-muted'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${hasGeminiKey(settings.geminiApiKey) ? 'bg-sage' : 'bg-muted/60'}`} />
            {hasGeminiKey(settings.geminiApiKey) ? t('Đã cài Gemini Key', 'Key Configured') : t('Chưa cài Key', 'Not Set')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={GEMINI_API_KEY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-xs py-2 min-h-[44px] border-sage-border text-sage"
          >
            <KeyRound className="w-3.5 h-3.5" />
            {t('Lấy Gemini API Key miễn phí (AI Studio)', 'Get Free Gemini API Key (AI Studio)')}
            <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-[11px] text-muted">
            🔒 {t('Chỉ lưu trong localStorage của máy này — không đẩy lên GitHub Gist.', 'Stored strictly in this device localStorage — never pushed to GitHub Gist.')}
          </span>
        </div>

        <form onSubmit={handleSaveGeminiConfig} className="rounded-2xl bg-subtle/80 border border-line p-3.5 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="gemini-api-key-input" className="font-bold text-ink flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-sage" />
                Gemini API Key
              </label>
              <button
                type="button"
                onClick={() => setShowGeminiKey((v) => !v)}
                className="text-muted hover:text-ink inline-flex items-center gap-1 text-[11px] min-h-[32px] px-1.5"
              >
                {showGeminiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showGeminiKey ? t('Ẩn', 'Hide') : t('Hiện', 'Show')}
              </button>
            </div>
            <input
              id="gemini-api-key-input"
              type={showGeminiKey ? 'text' : 'password'}
              className="input-field py-2.5 text-xs font-mono"
              placeholder={t('Dán khóa AQ... hoặc AIza... từ Google AI Studio', 'Paste AQ... or AIza... key from Google AI Studio')}
              value={geminiKeyInput}
              onChange={(e) => setGeminiKeyInput(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label htmlFor="gemini-model-input" className="font-bold text-ink">
                {t('Model Gemini (mặc định gemini-3.5-flash-lite)', 'Gemini Model (default gemini-3.5-flash-lite)')}
              </label>
              <div className="flex flex-wrap items-center gap-1">
                {(['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGeminiModelInput(preset)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-mono border ${
                      geminiModelInput === preset
                        ? 'bg-sage-soft border-sage-border text-sage font-bold'
                        : 'bg-surface border-line text-muted hover:text-ink'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="gemini-model-input"
              type="text"
              className="input-field py-2 text-xs font-mono"
              placeholder={DEFAULT_GEMINI_MODEL}
              value={geminiModelInput}
              onChange={(e) => setGeminiModelInput(e.target.value)}
              spellCheck={false}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button type="submit" className="btn-primary text-xs py-2.5 min-h-[44px]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t('Lưu cấu hình AI', 'Save AI Settings')}
            </button>

            <button
              type="button"
              disabled={geminiTesting || !geminiKeyInput.trim()}
              onClick={handleTestGeminiConnection}
              className="btn-secondary text-xs py-2.5 min-h-[44px] border-sage-border text-sage"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${geminiTesting ? 'animate-spin' : ''}`} />
              {geminiTesting ? t('Đang kiểm tra...', 'Testing...') : t('Kiểm tra kết nối', 'Test Connection')}
            </button>

            {hasGeminiKey(settings.geminiApiKey) && (
              <button
                type="button"
                onClick={handleClearGeminiKey}
                className="ml-auto text-xs text-muted hover:text-coral inline-flex items-center gap-1 px-2.5 py-2 min-h-[44px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('Xóa Key', 'Remove Key')}
              </button>
            )}
          </div>
        </form>

        {geminiTestStatus && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2 leading-relaxed ${
              geminiTestStatus.ok ? 'grade-correct-box' : 'grade-wrong-box'
            }`}
          >
            {geminiTestStatus.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 grade-correct-text" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{geminiTestStatus.message}</span>
          </div>
        )}

        <p className="text-[11px] text-muted leading-relaxed">
          💡 {t(
            'Mẹo đồng bộ nhanh sang Android: Ở khung GitHub Gist bên trên, bấm "Hiện mã QR ghép nối" và tích chọn "Kèm Gemini Key vào mã QR ghép nối" (tắt mặc định) để quét 1 chạm là điện thoại có ngay AI chấm bài.',
            'Quick Android tip: In the GitHub Gist panel above, open "Show Phone Pairing QR" and tick "Include Gemini Key in pairing QR" (off by default) to transfer your key to Android in one scan.'
          )}
        </p>
      </section>

      {/* 2B. Manual JSON Backup & Optional Supabase Drawer */}
      <section className="card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sage" />
              {t('Sao lưu thủ công (.json)', 'Manual JSON Backup (.json)')}
            </h2>
            <p className="text-xs text-muted mt-1">
              {t(
                'Xuất file .json 1 chạm để lưu dự phòng thủ công hoặc chuyển dữ liệu không cần kết nối mạng.',
                'Export a portable .json snapshot anytime for manual offline backups or device transfers.'
              )}
            </p>
          </div>
          {settings.lastBackupAt && (
            <span className="text-[11px] font-mono text-muted">
              {t('Sao lưu gần nhất:', 'Last backup:')} {settings.lastBackupAt.slice(0, 10)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleExportBackup} className="btn-primary text-xs">
            <Download className="w-4 h-4" />
            Export Backup (.json)
          </button>

          <div className="inline-flex rounded-xl bg-subtle p-1 border border-line text-xs">
            <button
              type="button"
              onClick={() => setBackupMode('merge')}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                backupMode === 'merge' ? 'bg-surface text-sage border border-sage-border' : 'text-muted'
              }`}
            >
              {t('Gộp thông minh', 'Smart Merge')}
            </button>
            <button
              type="button"
              onClick={() => setBackupMode('replace')}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                backupMode === 'replace' ? 'bg-surface text-coral border border-coral-border' : 'text-muted'
              }`}
            >
              {t('Ghi đè toàn bộ', 'Replace All')}
            </button>
          </div>

          <label className="btn-secondary text-xs cursor-pointer">
            <Upload className="w-4 h-4" />
            Import Backup (.json)
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => handleImportBackup(e.target.files?.[0])}
            />
          </label>
        </div>

        {/* Collapsible Secondary Option: Supabase Cloud Sync */}
        <div className="rounded-2xl bg-subtle/60 border border-line overflow-hidden">
          <button
            type="button"
            onClick={() => setSupabaseDrawerOpen((v) => !v)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-muted hover:text-ink"
          >
            <span className="inline-flex items-center gap-2">
              <Cloud className="w-3.5 h-3.5 text-sage" />
              {t('Tùy chọn thay thế: Đồng bộ qua Supabase Cloud', 'Alternative: Supabase Cloud Sync')}
            </span>
            {supabaseDrawerOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {supabaseDrawerOpen && (
            <div className="px-3.5 pb-3.5 pt-2 border-t border-line space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="url"
                  className="input-field py-2 text-xs font-mono"
                  placeholder="Supabase Project URL (https://xxx.supabase.co)"
                  value={sbUrl}
                  onChange={(e) => setSbUrl(e.target.value)}
                />
                <input
                  type="password"
                  className="input-field py-2 text-xs font-mono"
                  placeholder="Supabase Anon Public Key"
                  value={sbKey}
                  onChange={(e) => setSbKey(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button type="button" onClick={handleSaveSupabaseConfig} className="btn-secondary text-xs py-1.5">
                  {t('Lưu cấu hình Supabase', 'Save Supabase keys')}
                </button>
                <button
                  type="button"
                  onClick={() => setSbSqlOpen((v) => !v)}
                  className="text-xs font-semibold text-sage hover:underline"
                >
                  {sbSqlOpen ? t('Ẩn file supabase_schema.sql', 'Hide supabase_schema.sql') : t('Xem mẫu supabase_schema.sql', 'View supabase_schema.sql')}
                </button>
              </div>

              {sbSqlOpen && (
                <pre className="rounded-xl bg-surface border border-line p-3 text-[11px] font-mono text-ink overflow-x-auto leading-relaxed">
{`create table if not exists public.fluentpath_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.fluentpath_backups enable row level security;
create policy "owner_rw" on public.fluentpath_backups
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);`}
                </pre>
              )}

              {supabaseReady && !sbUserEmail && (
                <form onSubmit={handleSendMagicLink} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-line">
                  <input
                    type="email"
                    required
                    className="input-field py-2 text-xs flex-1"
                    placeholder={t('Nhập email nhận Magic Link...', 'Enter email for Magic Link...')}
                    value={sbEmail}
                    onChange={(e) => setSbEmail(e.target.value)}
                  />
                  <button type="submit" disabled={sbBusy} className="btn-primary text-xs py-2 shrink-0">
                    <Mail className="w-3.5 h-3.5" />
                    {t('Gửi Magic Link', 'Send Magic Link')}
                  </button>
                </form>
              )}

              {sbUserEmail && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" disabled={sbBusy} onClick={handleCloudPush} className="btn-primary text-xs py-2">
                      <CloudUpload className="w-3.5 h-3.5" />
                      {t('Push lên Cloud', 'Push to Cloud')}
                    </button>
                    <button type="button" disabled={sbBusy} onClick={handleCloudPull} className="btn-secondary text-xs py-2">
                      <CloudDownload className="w-3.5 h-3.5" />
                      Pull & Smart Merge
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOutSupabase(settings);
                      setSbUserEmail(null);
                      showToast(t('Đã đăng xuất Supabase Cloud', 'Signed out of Supabase Cloud'), 'blush');
                    }}
                    className="text-xs text-muted hover:text-coral inline-flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {t('Đăng xuất', 'Sign out')}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3. Anki / CSV / TSV Vocabulary Importer */}
      <section className="card p-5 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-sage" />
            {t('Anki / CSV / TSV Importer (hỗ trợ câu ngữ cảnh SRS)', 'Anki / CSV / TSV Importer (with SRS context sentences)')}
          </h2>
          <p className="text-xs text-muted">
            {t(
              'Chọn file .txt / .csv xuất từ Anki. Câu ví dụ tự động được lưu làm contextSentence với từ đích in đậm.',
              'Import .txt or .csv exported from Anki. Example sentences are saved as bolded contextSentence cards.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="btn-secondary text-xs cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            {t('Chọn file .csv / .txt', 'Choose .csv / .txt file')}
            <input
              type="file"
              accept=".csv,.tsv,.txt,text/plain,text/csv"
              className="hidden"
              onChange={(e) => handleCsvFileUpload(e.target.files?.[0])}
            />
          </label>
          <button
            type="button"
            onClick={() =>
              setRawDelimited(
                'word,meaning_vi,ipa,contextSentence,unit\nbenefit,lợi ích,/ˈbenɪfɪt/,Daily reading brings a huge benefit to vocabulary.,3\ncertain,chắc chắn,/ˈsɜːtən/,I am certain that steady practice works.,3\nchance,cơ hội,/tʃɑːns/,Take every chance to speak English aloud.,3'
              )
            }
            className="btn-ghost text-xs text-sage"
          >
            {t('Điền dữ liệu mẫu Unit 3 để thử', 'Load Unit 3 sample rows')}
          </button>
        </div>

        <textarea
          rows={4}
          className="input-field font-mono text-xs"
          placeholder={t(
            'Dán nội dung CSV/TSV tại đây (VD: word,meaning_vi,ipa,contextSentence,unit)...',
            'Paste CSV/TSV rows here (e.g. word,meaning_vi,ipa,contextSentence,unit)...'
          )}
          value={rawDelimited}
          onChange={(e) => setRawDelimited(e.target.value)}
        />

        {parsedCsv.rows.length > 0 && (
          <div className="space-y-3 rounded-xl bg-subtle border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                {t(`Phát hiện ${parsedCsv.rows.length} dòng · dấu phân tách`, `Detected ${parsedCsv.rows.length} rows · delimiter`)}{' '}
                <code className="font-mono">{parsedCsv.delimiter === '\t' ? 'TAB' : parsedCsv.delimiter}</code>
              </span>
              <label className="inline-flex items-center gap-1.5 text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasHeader}
                  onChange={(e) => setHasHeader(e.target.checked)}
                  className="accent-[#4E7E63]"
                />
                {t('Dòng đầu là tiêu đề cột', 'First row is header')}
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-muted">{t('Nạp vào Book', 'Target Book')}</span>
                <select
                  className="input-field py-1.5 text-xs"
                  value={targetBook}
                  onChange={(e) => setTargetBook(Number(e.target.value))}
                >
                  <option value={1}>Book 1</option>
                  <option value={2}>Book 2</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-muted">{t('Cấp độ yêu cầu', 'Required Stage')}</span>
                <select
                  className="input-field py-1.5 text-xs"
                  value={targetStage}
                  onChange={(e) => setTargetStage(Number(e.target.value) as StageId)}
                >
                  <option value={1}>{t('Chặng 1 (A2 → B1)', 'Stage 1 (A2 → B1)')}</option>
                  <option value={2}>{t('Chặng 2 (B1 → 6.0)', 'Stage 2 (B1 → 6.0)')}</option>
                  <option value={3}>{t('Chặng 3 (6.0 → 7.5+)', 'Stage 3 (6.0 → 7.5+)')}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-muted">{t('Unit mặc định', 'Default Unit')}</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={defaultUnit}
                  onChange={(e) => setDefaultUnit(Number(e.target.value) || 1)}
                  className="input-field py-1.5 text-xs font-mono"
                />
              </label>
              {[
                { label: t('Cột Từ (Front)', 'Word Column (Front)'), val: colWord, set: setColWord, optional: false },
                { label: t('Cột Nghĩa (Back)', 'Meaning Column (Back)'), val: colMeaning, set: setColMeaning, optional: false },
                { label: t('Cột IPA / Pinyin', 'IPA / Pinyin Column'), val: colIpa, set: setColIpa, optional: true },
                { label: t('Cột Câu ngữ cảnh', 'Context Sentence Column'), val: colExample, set: setColExample, optional: true },
                { label: t('Cột Tag / Unit', 'Unit / Tag Column'), val: colUnit, set: setColUnit, optional: true }
              ].map((m) => (
                <label key={m.label} className="space-y-1">
                  <span className="text-muted">{m.label}</span>
                  <select
                    className="input-field py-1.5 text-xs"
                    value={m.val}
                    onChange={(e) => m.set(Number(e.target.value))}
                  >
                    {m.optional && <option value={-1}>{t('(Bỏ qua)', '(Skip)')}</option>}
                    {Array.from({ length: Math.max(1, maxColumns) }, (_, idx) => (
                      <option key={idx} value={idx}>
                        {t('Cột', 'Col')} {idx + 1} ({parsedCsv.rows[0]?.[idx]?.slice(0, 14) || '...'})
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <div className="overflow-x-auto rounded-lg border border-line bg-surface">
              <table className="w-full text-left text-xs">
                <thead className="bg-subtle/80 text-muted">
                  <tr>
                    <th className="py-1.5 px-2.5">{t('Từ', 'Word')}</th>
                    <th className="py-1.5 px-2.5">{t('Nghĩa', 'Meaning')}</th>
                    <th className="py-1.5 px-2.5">IPA/Pinyin</th>
                    <th className="py-1.5 px-2.5">{t('Câu ngữ cảnh', 'Context Sentence')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {previewRows.map((r, i) => (
                    <tr key={i}>
                      <td className="py-1.5 px-2.5 font-semibold">{r[colWord] ?? ''}</td>
                      <td className="py-1.5 px-2.5">{r[colMeaning] ?? ''}</td>
                      <td className="py-1.5 px-2.5 font-mono text-muted">{colIpa >= 0 ? r[colIpa] ?? '' : '—'}</td>
                      <td className="py-1.5 px-2.5 text-muted truncate max-w-[200px]">
                        {colExample >= 0 ? r[colExample] ?? '' : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={handleImportVocab} className="btn-primary text-xs">
                <CheckCircle2 className="w-4 h-4" />
                {t(
                  `Nạp ${hasHeader ? parsedCsv.rows.length - 1 : parsedCsv.rows.length} thẻ vào SRS`,
                  `Import ${hasHeader ? parsedCsv.rows.length - 1 : parsedCsv.rows.length} cards to SRS`
                )}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 4. JSON Lesson Importer (with requiredStage & contextSentence schema) */}
      <section className="card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <FileJson className="w-4 h-4 text-blush" />
            {t('Nạp nội dung theo cấp độ (JSON — hỗ trợ requiredStage & contextSentence)', 'Level-Gated Content Importer (JSON)')}
          </h2>
          <p className="text-xs text-muted mt-0.5">
            {t(
              'Tải file JSON mẫu cho Grammar, Dictation, Reading, Vocab SRS hoặc Collocations/C1–C2 Academic.',
              'Download sample JSON templates for Grammar, Dictation, Reading, Vocab SRS, or Collocations/C1–C2.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'grammar', label: t('Ngữ pháp', 'Grammar') },
              { id: 'dictation', label: 'Dictation' },
              { id: 'reading', label: 'Reading' },
              { id: 'vocab', label: 'Vocab (contextSentence)' },
              { id: 'academic', label: 'Collocations / C1–C2' }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setJsonType(item.id);
                setJsonValidation(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                jsonType === item.id
                  ? 'bg-blush-soft border-blush text-blush'
                  : 'bg-subtle border-line text-muted'
              }`}
            >
              {item.label}
            </button>
          ))}

          <button type="button" onClick={downloadSampleJson} className="btn-secondary text-xs py-1.5">
            <Download className="w-3.5 h-3.5" />
            {t('Tải file JSON mẫu', 'Download Sample JSON')}
          </button>
          <button
            type="button"
            onClick={() => {
              setJsonText(JSON.stringify(SAMPLE_JSON_TEMPLATES[jsonType], null, 2));
              setJsonValidation(null);
            }}
            className="btn-ghost text-xs text-sage"
          >
            {t('Dán mẫu vào khung', 'Paste template')}
          </button>
        </div>

        <textarea
          rows={6}
          className="input-field font-mono text-xs"
          placeholder={t(
            'Dán JSON theo schema mẫu ({ "type": "grammar", "items": [{ "requiredStage": 2, ... }] })...',
            'Paste JSON matching the schema ({ "type": "grammar", "items": [{ "requiredStage": 2, ... }] })...'
          )}
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            setJsonValidation(null);
          }}
        />

        {jsonValidation && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs border ${
              jsonValidation.ok
                ? 'bg-sage-soft border-sage-border text-sage'
                : 'bg-coral-soft border-coral-border text-coral'
            }`}
          >
            {jsonValidation.message}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              const res = validateJsonInput();
              setJsonValidation({ ok: res.ok, message: res.message });
            }}
            className="btn-secondary text-xs"
            disabled={!jsonText.trim()}
          >
            {t('Kiểm tra hợp lệ', 'Validate JSON')}
          </button>
          <button
            type="button"
            onClick={handleImportJsonContent}
            className="btn-primary text-xs"
            disabled={!jsonText.trim()}
          >
            {t('Nạp nội dung vào app', 'Import Content')}
          </button>
        </div>
      </section>

      {/* 5. ShiftHealth-Synced 3-Skin Switcher (Inline Sáng | Tối | Hệ thống), Motion Toggle, Language & Overrides */}
      <section id="level-override" className="card p-5 space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-ink">
          <Globe className="w-4 h-4 text-sage" />
          {t('Giao diện 3 Thế Giới, Chuyển động & Ngôn ngữ', '3-Skin Appearance, Motion & Language')}
        </div>

        {/* 3 Skin Cards with Built-In Sáng | Tối | Hệ thống Bar + Collapsible Biến thể màu */}
        <div className="rounded-2xl bg-subtle border border-line p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line">
            <div>
              <div className="text-xs font-extrabold text-ink flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-sage" />
                {t('Chọn Thế Giới & Độ Sáng Riêng Từng Skin (Lưu cục bộ theo máy)', '3-Skin Worlds & Independent Brightness (Device-Local)')}
              </div>
              <p className="text-[11px] text-muted mt-0.5">
                {t(
                  '6 tổ hợp chuẩn đồng bộ ShiftHealth (không xanh dương, không đen tuyền). Màu chấm bài tách riêng: Đúng #2E8B57/#5EC28E · Sai #D95F02/#FF8A50 + gạch ngang.',
                  '6 ShiftHealth-synced palettes (zero blue/cyan, zero pure black). Semantic grading separated from Warrior red.'
                )}
              </p>
            </div>
            <SkinModeToggle skinMode={skinMode} onChange={setSkinMode} uiLang={uiLang} />
          </div>

          {/* 3 Skin Cards, each with its own Sáng | Tối | Hệ thống bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(
              [
                {
                  id: 'botanical' as const,
                  icon: '🌿',
                  nameVi: 'Thiên nhiên',
                  nameEn: 'Nature',
                  lightName: t('Khu Vườn Ban Mai', 'Morning Garden'),
                  darkName: t('Rừng Rêu Đêm', 'Mossy Night Forest'),
                  swatches: ['#F4F7F0', '#2E7D52', '#E27D98', '#182920'],
                  mode:
                    botanicalTheme === 'auto'
                      ? 'auto'
                      : BOTANICAL_THEME_MAP[resolvedBotanicalTheme].isDark
                        ? 'dark'
                        : 'light',
                  onLight: () => {
                    setSkinMode('botanical');
                    setBotanicalTheme('morning-pine');
                  },
                  onDark: () => {
                    setSkinMode('botanical');
                    setBotanicalTheme('starry-campfire');
                  },
                  onAuto: () => {
                    setSkinMode('botanical');
                    setBotanicalTheme('auto');
                  }
                },
                {
                  id: 'warrior' as const,
                  icon: '⚔️',
                  nameVi: 'Chiến binh',
                  nameEn: 'Eastern Warrior',
                  lightName: t('Sa Trường Bình Minh', 'Crimson Dawn'),
                  darkName: t('Đêm Huyết Chiến', 'Bloodlit Night'),
                  swatches: ['#FAF3EF', '#B71C1C', '#A86F24', '#241416'],
                  mode:
                    warriorTheme === 'auto'
                      ? 'auto'
                      : WARRIOR_THEME_MAP[resolvedWarriorTheme].isDark
                        ? 'dark'
                        : 'light',
                  onLight: () => {
                    setSkinMode('warrior');
                    setWarriorTheme('crimson-dawn');
                  },
                  onDark: () => {
                    setSkinMode('warrior');
                    setWarriorTheme('night-camp');
                  },
                  onAuto: () => {
                    setSkinMode('warrior');
                    setWarriorTheme('auto');
                  }
                },
                {
                  id: 'cultivation' as const,
                  icon: '☯️',
                  nameVi: 'Tu tiên RTOC',
                  nameEn: 'Cultivation RTOC',
                  lightName: t('Thanh Vân Ngọc Giản', 'Azure Jade Scroll'),
                  darkName: t('Tử Khí Tu Di', 'Violet Sumeru Night'),
                  swatches: ['#F5F2E9', '#2C7A5B', '#D6A85C', '#231A29'],
                  mode:
                    cultivationTheme === 'auto'
                      ? 'auto'
                      : CULTIVATION_THEME_MAP[resolvedCultivationTheme].isDark
                        ? 'dark'
                        : 'light',
                  onLight: () => {
                    setSkinMode('cultivation');
                    setCultivationTheme('azure-jade');
                  },
                  onDark: () => {
                    setSkinMode('cultivation');
                    setCultivationTheme('sumeru-night');
                  },
                  onAuto: () => {
                    setSkinMode('cultivation');
                    setCultivationTheme('auto');
                  }
                }
              ] as const
            ).map((card) => {
              const isCurrentSkin = skinMode === card.id;
              return (
                <div
                  key={card.id}
                  onClick={() => setSkinMode(card.id)}
                  className={`rounded-2xl p-3.5 border transition-colors cursor-pointer space-y-2.5 ${
                    isCurrentSkin
                      ? 'bg-sage-soft/55 border-sage border-b-2 shadow-cozy'
                      : 'bg-surface border-line hover:border-sage-border'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-display font-extrabold text-ink flex items-center gap-1.5">
                      <span>{card.icon}</span>
                      <span>{uiLang === 'en' ? card.nameEn : card.nameVi}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      {card.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-3.5 h-3.5 rounded-full border border-line/80"
                          style={{ background: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="text-[11px] text-muted leading-snug">
                    {card.lightName} · {card.darkName}
                  </div>

                  {/* Inline Independent Brightness Segmented Bar: Sáng | Tối | Hệ thống */}
                  <div
                    className="grid grid-cols-3 gap-1 rounded-xl bg-subtle p-1 border border-line"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={card.onLight}
                      className={`py-1.5 rounded-lg text-[11px] font-display font-bold transition-colors ${
                        card.mode === 'light'
                          ? 'bg-surface text-sage border border-sage-border shadow-sm'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {t('Sáng', 'Light')}
                    </button>
                    <button
                      type="button"
                      onClick={card.onDark}
                      className={`py-1.5 rounded-lg text-[11px] font-display font-bold transition-colors ${
                        card.mode === 'dark'
                          ? 'bg-surface text-sage border border-sage-border shadow-sm'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {t('Tối', 'Dark')}
                    </button>
                    <button
                      type="button"
                      onClick={card.onAuto}
                      className={`py-1.5 rounded-lg text-[11px] font-display font-bold transition-colors ${
                        card.mode === 'auto'
                          ? 'bg-surface text-sage border border-sage-border shadow-sm'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {t('Hệ thống', 'System')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Layer-5 Motion Toggle (Local-only + Auto-Zen Freeze) */}
          <div className="rounded-xl bg-surface border border-line p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold text-ink flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sage" />
                {t('Chuyển động cảnh quan lớp 5 (Bụi nắng / Tàn lửa / Linh khí)', 'Layer-5 Ambient Particles (Petals / Embers / Qi)')}
              </div>
              <p className="text-[11px] text-muted mt-0.5 leading-relaxed">
                {t(
                  'Tắt mặc định để tĩnh 100% siêu tiết kiệm pin. Khi bật, tự động đóng băng hoàn toàn (Auto-Zen Freeze) ngay khi vào bài học SRS, Grammar, Dictation, IPA, Writing, Speaking.',
                  'Off by default for 100% static battery savings. When ON, automatically freezes during active study sessions (Auto-Zen Freeze).'
                )}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={motionEnabled}
              onClick={() => {
                setMotionEnabled(!motionEnabled);
                showToast(
                  !motionEnabled
                    ? t('Đã bật hiệu ứng hạt lớp 5 (tự đóng băng khi vào học).', 'Layer-5 ambient particles enabled (auto-freezes during study).')
                    : t('Đã tắt chuyển động — giao diện 100% tĩnh tiết kiệm pin.', 'Motion disabled — 100% static mode.'),
                  'sage'
                );
              }}
              className={`px-3.5 py-2 min-h-[40px] rounded-full text-xs font-display font-bold border transition-colors shrink-0 ${
                motionEnabled
                  ? 'bg-sage text-white border-sage-deep'
                  : 'bg-subtle text-muted border-line hover:text-ink'
              }`}
            >
              {motionEnabled ? t('Đang BẬT', 'ON') : t('Đang TẮT (Tĩnh)', 'OFF (Static)')}
            </button>
          </div>

          {/* Collapsible Secondary Palette Variants ("Biến thể màu" — warm/green/pink/crimson/plum/wood ONLY) */}
          <div className="rounded-xl bg-surface/85 border border-line overflow-hidden">
            <button
              type="button"
              onClick={() => setVariantsOpen((v) => !v)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-display font-bold text-ink hover:bg-subtle/60"
            >
              <span>
                {t(
                  `Biến thể màu phụ cho ${isCultivation ? 'Tu tiên' : isWarrior ? 'Chiến binh' : 'Thiên nhiên'}`,
                  `Color variants for ${isCultivation ? 'Cultivation' : isWarrior ? 'Warrior' : 'Nature'}`
                )}
              </span>
              {variantsOpen ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
            </button>

            {variantsOpen && (
              <div className="p-3.5 pt-1 border-t border-line grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {(isCultivation ? CULTIVATION_THEMES : isWarrior ? WARRIOR_THEMES : BOTANICAL_THEMES).map((th) => {
                  const selected = isCultivation
                    ? cultivationTheme === th.id
                    : isWarrior
                      ? warriorTheme === th.id
                      : botanicalTheme === th.id;
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => {
                        if (isCultivation) setCultivationTheme(th.id as typeof resolvedCultivationTheme);
                        else if (isWarrior) setWarriorTheme(th.id as typeof resolvedWarriorTheme);
                        else setBotanicalTheme(th.id as typeof resolvedBotanicalTheme);
                      }}
                      className={`rounded-xl p-2.5 text-left border transition-colors flex items-center justify-between gap-2 ${
                        selected ? 'bg-sage-soft border-sage' : 'bg-subtle/65 border-line hover:border-sage-border'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-display font-bold text-ink truncate">
                          {uiLang === 'en' ? th.nameEn : th.nameVi}
                        </div>
                        <div className="text-[10px] text-muted">
                          {th.isDark ? t('Tối', 'Dark') : t('Sáng', 'Light')}
                          {th.isCore ? ` · ${t('Chuẩn', 'Core')}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {th.swatches.map((hex, i) => (
                          <span
                            key={i}
                            className="w-3.5 h-3.5 rounded-full border border-line/80"
                            style={{ background: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="text-[11px] text-muted flex flex-wrap items-center justify-between gap-2">
            <span>
              {t('Đang áp dụng:', 'Active palette:')}{' '}
              <strong className="text-ink">
                {isCultivation
                  ? uiLang === 'en'
                    ? CULTIVATION_THEME_MAP[resolvedCultivationTheme].nameEn
                    : CULTIVATION_THEME_MAP[resolvedCultivationTheme].nameVi
                  : isWarrior
                    ? uiLang === 'en'
                      ? WARRIOR_THEME_MAP[resolvedWarriorTheme].nameEn
                      : WARRIOR_THEME_MAP[resolvedWarriorTheme].nameVi
                    : uiLang === 'en'
                      ? BOTANICAL_THEME_MAP[resolvedBotanicalTheme].nameEn
                      : BOTANICAL_THEME_MAP[resolvedBotanicalTheme].nameVi}
              </strong>
            </span>
            <span>
              {t('Phiên bản:', 'Build:')}{' '}
              <strong className="font-mono text-ink">{APP_VERSION}</strong>
            </span>
          </div>
        </div>

        {/* Full UI Language Selector (keeps Vietnamese translations & explanations intact) */}
        <div className="rounded-xl bg-sage-soft/45 border border-sage-border p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-ink">
              {t('Ngôn ngữ giao diện (UI Language)', 'Interface Language (UI)')}
            </div>
            <p className="text-[11px] text-muted mt-0.5">
              {t(
                'Chuyển toàn bộ nút/menu sang Tiếng Anh mà vẫn giữ nguyên tiếng Việt cho nghĩa từ, dịch câu và giải thích kết quả.',
                'Switch all menus and controls to English while keeping Vietnamese word meanings, translations, and explanations.'
              )}
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-surface p-1 border border-line text-xs shrink-0">
            <button
              type="button"
              onClick={() => setUiLang('vi')}
              className={`px-3 py-1 rounded-lg font-semibold ${
                uiLang === 'vi' ? 'bg-sage text-white' : 'text-muted hover:text-ink'
              }`}
            >
              Tiếng Việt
            </button>
            <button
              type="button"
              onClick={() => setUiLang('en')}
              className={`px-3 py-1 rounded-lg font-semibold ${
                uiLang === 'en' ? 'bg-sage text-white' : 'text-muted hover:text-ink'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* FSRS Engine Parameters (desiredRetention + Hardcore Recall) */}
        <div className="rounded-2xl bg-blush-soft/45 border border-blush-border p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-xs font-bold text-ink flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blush" />
              {t('Độ chắc trí nhớ FSRS (desiredRetention)', 'FSRS Desired Retention')}
            </span>
            <select
              className="input-field py-2 text-xs"
              value={settings.desiredRetention ?? 0.92}
              onChange={(e) => {
                updateSettings({ desiredRetention: Number(e.target.value) });
                showToast(
                  t(
                    `Đã cập nhật FSRS desiredRetention = ${Math.round(Number(e.target.value) * 100)}%`,
                    `Updated FSRS desiredRetention = ${Math.round(Number(e.target.value) * 100)}%`
                  ),
                  'sage'
                );
              }}
            >
              <option value={0.88}>{t('88% — Nhẹ nhàng hơn, ít thẻ ôn', '88% — Lighter daily workload')}</option>
              <option value={0.9}>{t('90% — Chuẩn Anki cân bằng', '90% — Balanced Anki default')}</option>
              <option value={0.92}>{t('92% — Mặc định Fast-Track (nhớ cực chắc)', '92% — Fast-Track default (high retention)')}</option>
              <option value={0.95}>{t('95% — Rất gắt (ôn dày hơn)', '95% — Very strict (frequent reviews)')}</option>
            </select>
          </label>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-surface/85 border border-line px-3 py-2.5">
            <div>
              <div className="text-xs font-bold text-ink">{t('Hardcore Recall (Gõ Cloze bắt buộc)', 'Hardcore Recall (Mandatory Cloze Typing)')}</div>
              <p className="text-[11px] text-muted">{t('Mặc định ép gõ đúng từ/câu sửa trước khi chấm điểm SRS.', 'Require typing the exact word/fix before grading SRS cards.')}</p>
            </div>
            <input
              type="checkbox"
              checked={settings.hardcoreRecall ?? true}
              onChange={(e) => updateSettings({ hardcoreRecall: e.target.checked })}
              className="accent-[#4E7E63] w-4 h-4 shrink-0"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="rounded-xl bg-subtle border border-line p-3.5 space-y-1.5">
            <span className="text-xs font-semibold text-ink">
              {t('Hạn mức từ mới SRS mỗi ngày (K1/K2/Nghỉ)', 'Daily new SRS cards (K1/K2/Off)')}
            </span>
            <select
              className="input-field py-2 text-xs"
              value={settings.dailyNewLimit}
              onChange={(e) => updateSettings({ dailyNewLimit: Number(e.target.value) })}
            >
              {[15, 20, 25, 30].map((n) => (
                <option key={n} value={n}>
                  {t(`${n} từ mới / ngày (Ca K3 mặc định = 0)`, `${n} new words / day (K3 defaults to 0)`)}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-xl bg-subtle border border-line p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">
                {t('Lộ trình ngôn ngữ (Track Switcher)', 'Study Track Switcher')}
              </span>
              <span className="text-[11px] font-mono text-muted">{settings.activeTrack}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTrack('en-ielts')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  settings.activeTrack === 'en-ielts'
                    ? 'bg-sage text-white border-sage'
                    : 'bg-surface border-line text-muted'
                }`}
              >
                {t('Tiếng Anh (A2 → IELTS)', 'English (A2 → IELTS)')}
              </button>

              {settings.zhUnlocked ? (
                <button
                  type="button"
                  onClick={() => setActiveTrack('zh-hsk')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    settings.activeTrack === 'zh-hsk'
                      ? 'bg-blush text-white border-blush'
                      : 'bg-surface border-line text-muted'
                  }`}
                >
                  {t('Tiếng Trung (HSK 1→4)', 'Chinese (HSK 1→4)')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ zhUnlocked: true });
                    showToast(
                      t(
                        'Đã mở khóa khung Tiếng Trung HSK 1→4 (dữ liệu Anh không bị ảnh hưởng)',
                        'Unlocked Chinese HSK 1→4 track (English progress untouched)'
                      ),
                      'blush'
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface border border-line text-muted hover:text-ink"
                >
                  <Lock className="w-3 h-3" />
                  {t('Tiếng Trung HSK 1→4 (Tạm khóa)', 'Chinese HSK 1→4 (Locked)')}
                </button>
              )}
            </div>

            <div className="rounded-lg bg-surface/80 border border-dashed border-butter-border p-2.5 space-y-1 text-[11px]">
              <div className="flex items-center justify-between gap-1 font-display font-bold text-ink">
                <span className="inline-flex items-center gap-1">
                  <Lock className="w-3 h-3 text-butter-deep dark:text-butter" />
                  {t(`Võ Đạo / Tâm Đạo (${RTOC_MARTIAL_HEART_TOTAL_STAGES} bậc)`, `Martial / Heart Dao (${RTOC_MARTIAL_HEART_TOTAL_STAGES} stages)`)}
                </span>
                <span className="text-[10px] text-butter-deep dark:text-butter">
                  {t('Mở cùng Tiếng Trung', 'Opens with zh-hsk')}
                </span>
              </div>
              <p className="text-[10px] text-muted leading-snug">
                {RTOC_MARTIAL_HEART_GROUPS.map((g) => g.badgeVi).join(' → ')}
              </p>
            </div>

            {settings.zhUnlocked && (
              <button
                type="button"
                onClick={() => {
                  updateSettings({ zhUnlocked: false, activeTrack: 'en-ielts' });
                  showToast(t('Đã ẩn lại lộ trình Tiếng Trung để tập trung Tiếng Anh', 'Relocked Chinese track to focus on English'), 'sage');
                }}
                className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink"
              >
                <Unlock className="w-3 h-3" />
                {t('Khóa lại track Tiếng Trung', 'Relock Chinese track')}
              </button>
            )}
          </div>
        </div>

        {/* Tucked-away Manual LevelGate Override */}
        <div className="rounded-xl bg-subtle/70 border border-line overflow-hidden">
          <button
            type="button"
            onClick={() => setOverrideOpen((v) => !v)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-muted hover:text-ink"
          >
            <span>
              {t(
                'Mở khóa sớm theo cấp độ (Override thủ công — dành cho người đã tự lên trình ngoài app)',
                'Manual LevelGate Override (for learners who already reached higher bands externally)'
              )}
            </span>
            {overrideOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {overrideOpen && (
            <div className="px-3.5 pb-3.5 pt-2 border-t border-line space-y-2 text-xs">
              <p className="text-[11px] text-coral">
                {t(
                  'Chỉ nên bật nếu bạn đã vững trình độ tương ứng bên ngoài app. Ca đêm K3 vẫn luôn tự khóa từ mới về 0 ở mọi giai đoạn.',
                  'Only enable if you already master the prerequisite band. Night shift K3 still locks new cards to 0 by default.'
                )}
              </p>

              {(
                [
                  {
                    key: 'stage2Override' as const,
                    label: t(
                      'Mở khóa sớm Stage 2 (B1 → 6.0): Study4 Hub, Collocations, Rubric 5.0→6.0',
                      'Unlock Stage 2 early (B1 → 6.0): Study4 Hub, Collocations, Band 5.0→6.0 Rubric'
                    ),
                    checked: gateState.stage2Override
                  },
                  {
                    key: 'stage3Override' as const,
                    label: t(
                      'Mở khóa sớm Stage 3 (6.0 → 7.5): C1–C2 Lab, Safe→Stretch, 1 Test = 1 Deep Review',
                      'Unlock Stage 3 early (6.0 → 7.5+): C1–C2 Lab, Safe→Stretch, 1 Test = 1 Deep Review'
                    ),
                    checked: gateState.stage3Override
                  },
                  {
                    key: 'stretch8Override' as const,
                    label: t('Mở khóa sớm tab 8.0 Stretch', 'Unlock 8.0+ Stretch tab early'),
                    checked: gateState.stretch8Override
                  }
                ]
              ).map((ov) => (
                <label key={ov.key} className="flex items-center gap-2.5 py-1 cursor-pointer text-ink">
                  <input
                    type="checkbox"
                    checked={ov.checked}
                    onChange={async (e) => {
                      await updateGateState({ [ov.key]: e.target.checked });
                      showToast(
                        e.target.checked
                          ? t('Đã bật mở khóa thủ công!', 'Manual unlock enabled!')
                          : t('Đã trả về cơ chế khóa tự động theo tiến độ.', 'Restored automatic progression gate.'),
                        'blush'
                      );
                    }}
                    className="accent-[#4E7E63] w-4 h-4"
                  />
                  <span>{ov.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
