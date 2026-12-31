import { db } from '../db/database';
import { trNow } from '../i18n/translations';
import type { ErrorLogItem, ErrorTab, ErrorTag, StageId, TrackId } from '../types/models';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const GEMINI_API_KEY_URL = 'https://aistudio.google.com/apikey';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MAX_AUDIO_BYTES = 4.5 * 1024 * 1024; // ~4.5 MB cap for reliable 4G Android upload
const REQUEST_TIMEOUT_MS = 45_000;

export interface AiMistakeItem {
  wrong: string;
  right: string;
  category: string;
  explanationVi: string;
}

export interface AiCriterionScore {
  label: string;
  score: string;
  noteVi: string;
}

export interface AiGradeResult {
  scoreOrBand: string;
  criteriaBreakdown?: AiCriterionScore[];
  summaryVi: string;
  mistakes: AiMistakeItem[];
  improvedVersion: string;
}

const GRADE_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['scoreOrBand', 'summaryVi', 'mistakes', 'improvedVersion'],
  properties: {
    scoreOrBand: {
      type: 'STRING',
      description: 'Overall band/score or concise verdict (e.g. "Band 6.5 (TR 6.5 · CC 6.5 · LR 6.0 · GRA 6.5)" or "B1 Tốt · 8.5/10").'
    },
    criteriaBreakdown: {
      type: 'ARRAY',
      description: 'Optional sub-scores (TR/TA, CC, LR, GRA for Stage 2-3 Writing, or 3 Speaking/IPA dimensions).',
      items: {
        type: 'OBJECT',
        required: ['label', 'score', 'noteVi'],
        properties: {
          label: { type: 'STRING' },
          score: { type: 'STRING' },
          noteVi: { type: 'STRING' }
        }
      }
    },
    summaryVi: {
      type: 'STRING',
      description: 'Short Vietnamese overview (2-3 sentences), explicitly mentioning if recurring Error Log weaknesses were repeated or fixed.'
    },
    mistakes: {
      type: 'ARRAY',
      description: 'Concrete mistakes found (up to 8 most impactful items). Empty array if none.',
      items: {
        type: 'OBJECT',
        required: ['wrong', 'right', 'category', 'explanationVi'],
        properties: {
          wrong: { type: 'STRING' },
          right: { type: 'STRING' },
          category: {
            type: 'STRING',
            description: 'One of: a/an/the, Tense/Verb, Spelling, Word Choice, Preposition, Sentence Structure, Pronunciation.'
          },
          explanationVi: { type: 'STRING' }
        }
      }
    },
    improvedVersion: {
      type: 'STRING',
      description: 'Natural rewritten English version suited strictly to the learner stage.'
    }
  }
} as const;

export function isOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
}

export function hasGeminiKey(apiKey?: string): boolean {
  return Boolean(apiKey && apiKey.trim().length >= 10);
}

/** Pick lightweight audio MIME type supported by Chrome PC, Android Chrome & Safari */
export function pickLightweightAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/mp4',
    'audio/ogg;codecs=opus'
  ];
  return candidates.find((mime) => MediaRecorder.isTypeSupported(mime));
}

/** Convert any Blob to raw base64 string (without data:...;base64, prefix) */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không đọc được dữ liệu media từ thiết bị.'));
    reader.readAsDataURL(blob);
  });
}

/** Compress large Task 1 chart screenshots to lightweight JPEG before sending over mobile 4G */
export async function compressImageBlobToJpegBase64(
  blob: Blob,
  maxDim = 1280,
  quality = 0.82
): Promise<{ mimeType: string; data: string }> {
  try {
    const imgUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image decode failed'));
        el.src = imgUrl;
      });
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const commaIdx = dataUrl.indexOf(',');
      return { mimeType: 'image/jpeg', data: commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl };
    } finally {
      URL.revokeObjectURL(imgUrl);
    }
  } catch {
    const raw = await blobToBase64(blob);
    return { mimeType: blob.type || 'image/png', data: raw };
  }
}

/** Pulls 3–5 top recurring personal weaknesses from Active Error Log for tailored AI grading */
export async function extractTopErrorWeaknesses(trackId: TrackId): Promise<string[]> {
  try {
    const items = await db.errorLogs.where('trackId').equals(trackId).toArray();
    if (items.length === 0) return [];

    // Count tag frequency so the learner's biggest recurring habit ranks highest
    const tagCounts = new Map<string, number>();
    for (const item of items) {
      tagCounts.set(item.tag, (tagCounts.get(item.tag) ?? 0) + 1);
    }

    const prioritized = [...items]
      .filter((e) => e.tab === 'mistake' || e.tab === 'dictation')
      .sort((a, b) => {
        const aUnresolved = (a.consecutiveCorrect ?? 0) < 3 ? 1 : 0;
        const bUnresolved = (b.consecutiveCorrect ?? 0) < 3 ? 1 : 0;
        if (aUnresolved !== bUnresolved) return bUnresolved - aUnresolved;
        const tagDiff = (tagCounts.get(b.tag) ?? 0) - (tagCounts.get(a.tag) ?? 0);
        if (tagDiff !== 0) return tagDiff;
        return b.createdAt.localeCompare(a.createdAt);
      })
      .slice(0, 5);

    return prioritized.map((e) => `[${e.tag}] "${e.wrongText}" -> "${e.rightText}"`);
  } catch {
    return [];
  }
}

function normalizeErrorTag(rawCategory: string): ErrorTag {
  const c = rawCategory.toLowerCase();
  if (c.includes('article') || c.includes('a/an') || c.includes('the') || c.includes('mạo từ')) return 'a/an/the';
  if (c.includes('tense') || c.includes('verb') || c.includes('thì') || c.includes('động từ')) return 'Tense/Verb';
  if (c.includes('spell') || c.includes('pronun') || c.includes('âm cuối') || c.includes('chính tả')) return 'Spelling';
  if (c.includes('prep') || c.includes('giới từ')) return 'Preposition';
  if (c.includes('struct') || c.includes('clause') || c.includes('order') || c.includes('cấu trúc')) return 'Sentence Structure';
  return 'Word Choice';
}

/** 1-tap save an AI-detected mistake into Active Error Log (deduplicated & tombstone-safe) */
export async function saveAiMistakeToErrorLog(params: {
  trackId: TrackId;
  mistake: AiMistakeItem;
  tab?: ErrorTab;
}): Promise<{ saved: boolean; duplicate: boolean }> {
  const { trackId, mistake, tab = 'mistake' } = params;
  const wrongClean = mistake.wrong.trim();
  const rightClean = mistake.right.trim();
  if (!rightClean) return { saved: false, duplicate: false };

  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const existing = await db.errorLogs.where('trackId').equals(trackId).toArray();
  const dup = existing.find(
    (item) => norm(item.wrongText) === norm(wrongClean) && norm(item.rightText) === norm(rightClean)
  );
  if (dup) {
    return { saved: false, duplicate: true };
  }

  const entry: ErrorLogItem = {
    id: `err-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    trackId,
    tab,
    wrongText: wrongClean || `[AI] ${mistake.category}`,
    rightText: rightClean,
    tag: normalizeErrorTag(mistake.category),
    noteVi: mistake.explanationVi.trim(),
    createdAt: new Date().toISOString(),
    reviewCount: 0,
    consecutiveCorrect: 0
  };
  await db.errorLogs.put(entry);
  return { saved: true, duplicate: false };
}

type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

function buildStageSystemInstruction(stage: StageId, taskHint: string): string {
  const stageRule =
    stage === 1
      ? [
          'LEARNER STAGE: Stage 1 (A2 -> B1 foundation, ~Band 4.5–5.0).',
          '- Grade warmly, clearly, and practically.',
          '- Focus strictly on core accuracy: verb tenses, a/an/the articles, singular/plural (-s/-es), basic prepositions, spelling, and word order.',
          '- Rewrite improvedVersion in clear, natural B1 English. STRICTLY DO NOT force C1–C2 academic words or artificial idioms.'
        ].join('\n')
      : [
          `LEARNER STAGE: Stage ${stage} (${stage === 2 ? 'B1 -> IELTS 6.0–6.5' : 'IELTS 6.5 -> 7.5+'}).`,
          '- Grade strictly like a real IELTS Examiner (zero sugarcoating).',
          '- Explicitly score official criteria (TR/TA, CC, LR, GRA for Writing; Pronunciation & Final Sounds, Fluency & Intonation, Grammar & Vocabulary for Speaking) in criteriaBreakdown and state exact deduction reasons in Vietnamese.',
          '- Rewrite improvedVersion strictly +1 band step higher (natural, idiomatic, never forced clichés).'
        ].join('\n');

  return [
    'You are FluentPath AI English Coach & IELTS Examiner.',
    stageRule,
    `TASK CONTEXT: ${taskHint}`,
    'OUTPUT RULES:',
    '- Always respond ONLY with valid JSON matching the requested schema.',
    '- Write summaryVi, noteVi, and explanationVi in concise, natural Vietnamese.',
    '- Keep mistakes focused on the 3–8 highest-impact errors (do not invent errors if the English is already correct).'
  ].join('\n\n');
}

function parseAiGradeJson(rawText: string): AiGradeResult {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned) as Partial<AiGradeResult>;
  const mistakes: AiMistakeItem[] = Array.isArray(parsed.mistakes)
    ? parsed.mistakes
        .filter((m) => m && typeof m.right === 'string' && m.right.trim().length > 0)
        .map((m) => ({
          wrong: typeof m.wrong === 'string' ? m.wrong.trim() : '',
          right: m.right.trim(),
          category: typeof m.category === 'string' && m.category.trim() ? m.category.trim() : 'Word Choice',
          explanationVi: typeof m.explanationVi === 'string' ? m.explanationVi.trim() : ''
        }))
    : [];

  const criteriaBreakdown: AiCriterionScore[] | undefined = Array.isArray(parsed.criteriaBreakdown)
    ? parsed.criteriaBreakdown
        .filter((c) => c && typeof c.label === 'string')
        .map((c) => ({
          label: c.label.trim(),
          score: typeof c.score === 'string' ? c.score.trim() : '',
          noteVi: typeof c.noteVi === 'string' ? c.noteVi.trim() : ''
        }))
    : undefined;

  return {
    scoreOrBand: typeof parsed.scoreOrBand === 'string' && parsed.scoreOrBand.trim() ? parsed.scoreOrBand.trim() : 'Đã chấm xong',
    criteriaBreakdown: criteriaBreakdown && criteriaBreakdown.length > 0 ? criteriaBreakdown : undefined,
    summaryVi: typeof parsed.summaryVi === 'string' && parsed.summaryVi.trim() ? parsed.summaryVi.trim() : 'Đã hoàn tất phân tích bài làm.',
    mistakes,
    improvedVersion: typeof parsed.improvedVersion === 'string' ? parsed.improvedVersion.trim() : ''
  };
}

function mapGeminiHttpError(status: number, bodyText: string): string {
  if (status === 400) {
    if (/API_KEY_INVALID|API key not valid/i.test(bodyText)) {
      return trNow(
        'Gemini API Key không hợp lệ. Hãy kiểm tra lại khóa trong Kho nội dung & Sao lưu.',
        'Invalid Gemini API Key. Please double-check your key in Library & Backup.'
      );
    }
    return trNow(
      'Yêu cầu gửi lên Gemini chưa hợp lệ (400). Thử thu gọn bài hoặc kiểm tra lại tên model.',
      'Invalid request to Gemini (400). Try shortening your input or checking the model name.'
    );
  }
  if (status === 403) {
    return trNow(
      'API Key không có quyền gọi model này (403). Hãy tạo khóa mới tại Google AI Studio.',
      'API Key lacks permission for this model (403). Please create a fresh key in Google AI Studio.'
    );
  }
  if (status === 404) {
    return trNow(
      'Không tìm thấy model đã chọn (404). Hãy đổi về mặc định "gemini-3.5-flash-lite".',
      'Selected model not found (404). Switch back to the default "gemini-3.5-flash-lite".'
    );
  }
  if (status === 429) {
    return trNow(
      'Đã chạm hạn mức miễn phí tạm thời của Gemini (429). Đợi khoảng 1 phút rồi thử lại hoặc dùng nút Copy Prompt.',
      'Temporary Gemini free-tier rate limit reached (429). Wait ~1 minute and retry, or use Copy Prompt.'
    );
  }
  if (status >= 500) {
    return trNow(
      `Máy chủ Gemini đang bận (${status}). Hãy thử lại sau vài giây.`,
      `Gemini server is busy (${status}). Please try again in a few seconds.`
    );
  }
  return trNow(`Lỗi gọi Gemini API (${status}).`, `Gemini API error (${status}).`);
}

async function callGeminiStructured(params: {
  apiKey: string;
  model?: string;
  systemInstruction: string;
  parts: GeminiPart[];
  temperature?: number;
}): Promise<AiGradeResult> {
  if (!isOnline()) {
    throw new Error(
      trNow(
        'Thiết bị đang ngoại tuyến (Offline). Hãy dùng nút "Copy Prompt" hoặc đợi có mạng để chấm AI.',
        'Device is offline. Use "Copy Prompt" or reconnect to grade with AI.'
      )
    );
  }
  const cleanKey = params.apiKey.trim();
  if (!cleanKey) {
    throw new Error(
      trNow(
        'Chưa nhập Gemini API Key. Vào Kho nội dung & Sao lưu → Chấm bài AI để dán khóa miễn phí.',
        'No Gemini API Key configured. Go to Library & Backup → AI Grader to paste your free key.'
      )
    );
  }

  const modelName = (params.model?.trim() || DEFAULT_GEMINI_MODEL).replace(/^models\//, '');
  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(modelName)}:generateContent`;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': cleanKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: params.systemInstruction }]
        },
        contents: [
          {
            role: 'user',
            parts: params.parts
          }
        ],
        generationConfig: {
          temperature: params.temperature ?? 0.25,
          responseMimeType: 'application/json',
          responseSchema: GRADE_RESPONSE_SCHEMA
        }
      }),
      signal: controller.signal
    });

    const rawBody = await res.text();
    if (!res.ok) {
      throw new Error(mapGeminiHttpError(res.status, rawBody));
    }

    const data = JSON.parse(rawBody) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
        finishReason?: string;
      }>;
    };

    const textOut = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim();

    if (!textOut) {
      throw new Error(
        trNow(
          'Gemini không trả về nội dung chấm bài. Vui lòng thử bấm lại.',
          'Gemini returned an empty grading response. Please try again.'
        )
      );
    }

    return parseAiGradeJson(textOut);
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw new Error(
        trNow(
          'Kết nối tới Gemini bị quá giờ (mạng chậm). Bài viết của bạn vẫn an toàn — hãy thử lại nhé.',
          'Connection to Gemini timed out (slow network). Your draft is safe — please retry.'
        )
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/** Quick connectivity & key validity test for Settings panel */
export async function testGeminiConnection(apiKey: string, model?: string): Promise<string> {
  if (!isOnline()) {
    throw new Error(
      trNow(
        'Đang ngoại tuyến (Offline) — cần có mạng để kiểm tra kết nối Gemini.',
        'Offline — an internet connection is required to test Gemini.'
      )
    );
  }
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error(
      trNow(
        'Vui lòng nhập Gemini API Key trước khi kiểm tra.',
        'Please enter your Gemini API Key before testing.'
      )
    );
  }
  const modelName = (model?.trim() || DEFAULT_GEMINI_MODEL).replace(/^models\//, '');
  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(modelName)}:generateContent`;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': cleanKey
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Reply with OK only.' }] }],
        generationConfig: { maxOutputTokens: 16, temperature: 0 }
      }),
      signal: controller.signal
    });
    const rawBody = await res.text();
    if (!res.ok) {
      throw new Error(mapGeminiHttpError(res.status, rawBody));
    }
    return trNow(`Kết nối thành công tới ${modelName}!`, `Connected successfully to ${modelName}!`);
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw new Error(
        trNow(
          'Kiểm tra kết nối bị quá giờ (timeout). Hãy kiểm tra mạng của bạn.',
          'Connection test timed out. Please check your network.'
        )
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/** 1. Grammar Output Paragraph & Writing Studio (Task 1 with optional chart image / Task 2 / Stage 1) */
export async function gradeWritingOrGrammar(params: {
  apiKey: string;
  model?: string;
  stage: StageId;
  trackId: TrackId;
  mode: 'grammar' | 'stage1' | 'task1' | 'task2';
  promptTopic: string;
  userText: string;
  stretchText?: string;
  grammarFocus?: string;
  imageBlob?: Blob | null;
}): Promise<AiGradeResult> {
  const weaknesses = await extractTopErrorWeaknesses(params.trackId);
  const parts: GeminiPart[] = [];

  if (params.imageBlob) {
    const compressed = await compressImageBlobToJpegBase64(params.imageBlob);
    parts.push({ inlineData: compressed });
  }

  const weaknessBlock =
    weaknesses.length > 0
      ? `\nPERSONAL RECURRING WEAKNESSES FROM LEARNER'S ERROR LOG (check explicitly if repeated or fixed, and comment in summaryVi):\n${weaknesses.map((w, i) => `${i + 1}. ${w}`).join('\n')}`
      : '';

  const taskDesc =
    params.mode === 'grammar'
      ? `Grammar Mandatory Output Paragraph. Target structure focus: ${params.grammarFocus || 'Core unit grammar'}.`
      : params.mode === 'task1'
        ? 'IELTS Writing Task 1. If a chart/map/process image is attached, strictly verify the accuracy of data, numbers, trends, and comparisons against the image!'
        : params.mode === 'task2'
          ? 'IELTS Writing Task 2 Essay. Evaluate TR, CC, LR, GRA strictly.'
          : 'Stage 1 Everyday Paragraph Writing (A2 -> B1).';

  const userPrompt = [
    `PROMPT / TOPIC: ${params.promptTopic}`,
    params.grammarFocus ? `TARGET GRAMMAR UNIT: ${params.grammarFocus}` : '',
    params.imageBlob ? 'NOTE: A Task 1 chart/map/process image is attached above — check every figure & trend against the image.' : '',
    weaknessBlock,
    `\nLEARNER WRITING:\n"""\n${params.userText.trim()}\n"""`,
    params.stretchText?.trim()
      ? `\nLEARNER STRETCH UPGRADE DRAFT:\n"""\n${params.stretchText.trim()}\n"""\nCompare both drafts and point out whether the Stretch Upgrade is natural.`
      : ''
  ]
    .filter(Boolean)
    .join('\n');

  parts.push({ text: userPrompt });

  return callGeminiStructured({
    apiKey: params.apiKey,
    model: params.model,
    systemInstruction: buildStageSystemInstruction(params.stage, taskDesc),
    parts
  });
}

/** 2. Speaking Pressure Mode & Pronunciation/IPA Lab (Multimodal Real Audio Grading) */
export async function gradeSpeakingOrIpa(params: {
  apiKey: string;
  model?: string;
  stage: StageId;
  trackId: TrackId;
  mode: 'speaking' | 'ipa';
  promptTopic: string;
  transcript?: string;
  stretchText?: string;
  targetWords?: string[];
  targetSentences?: string[];
  audioBlob?: Blob | null;
}): Promise<AiGradeResult> {
  if (!params.audioBlob && !params.transcript?.trim()) {
    throw new Error(
      trNow(
        'Hãy ghi âm giọng nói hoặc nhập transcript trước khi chấm AI.',
        'Please record audio or enter a transcript before grading with AI.'
      )
    );
  }

  const parts: GeminiPart[] = [];

  if (params.audioBlob) {
    if (params.audioBlob.size > MAX_AUDIO_BYTES) {
      throw new Error(
        trNow(
          'File ghi âm vượt quá ~4.5 MB (quá dài để gửi nhanh qua 4G). Hãy ghi gọn khoảng 30 giây – 2 phút nhé.',
          'Recording exceeds ~4.5 MB (too large for fast mobile upload). Keep recordings around 30s–2m.'
        )
      );
    }
    const base64Audio = await blobToBase64(params.audioBlob);
    // Clean codec parameter if present (Gemini expects base mime like audio/webm or audio/mp4)
    const rawMime = (params.audioBlob.type || 'audio/webm').split(';')[0].trim() || 'audio/webm';
    parts.push({
      inlineData: {
        mimeType: rawMime,
        data: base64Audio
      }
    });
  }

  const weaknesses = params.mode === 'speaking' ? await extractTopErrorWeaknesses(params.trackId) : [];
  const weaknessBlock =
    weaknesses.length > 0
      ? `\nPERSONAL RECURRING WEAKNESSES FROM ERROR LOG (check if repeated or overcome):\n${weaknesses.map((w, i) => `${i + 1}. ${w}`).join('\n')}`
      : '';

  const taskDesc =
    params.mode === 'ipa'
      ? [
          'Pronunciation & IPA Audio Assessment (Vietnamese learner).',
          'Return EXACTLY 3 items in criteriaBreakdown:',
          '1) label: "Phát âm & Âm cuối" (specifically catch dropped /s/, /z/, /t/, /d/, /ed/, /θ/, /ð/, vowel length & word stress)',
          '2) label: "Độ trôi chảy & Ngữ điệu"',
          '3) label: "Rõ nghĩa & Tự nhiên"'
        ].join(' ')
      : [
          'Speaking Assessment (from real voice recording and/or transcript).',
          'Return EXACTLY 3 items in criteriaBreakdown:',
          '1) label: "Phát âm & Âm cuối" (specifically identify words missing /s/, /z/, /t/, /d/, /ed/ or wrong stress in the audio)',
          '2) label: "Độ trôi chảy & Ngữ điệu"',
          '3) label: "Ngữ pháp & Từ vựng"',
          'Provide a natural spoken improvedVersion.'
        ].join(' ');

  const userPrompt = [
    `SPEAKING / IPA TOPIC: ${params.promptTopic}`,
    params.targetWords?.length ? `TARGET PRACTICE WORDS: ${params.targetWords.join(', ')}` : '',
    params.targetSentences?.length ? `TARGET PRACTICE SENTENCES:\n- ${params.targetSentences.join('\n- ')}` : '',
    params.audioBlob
      ? 'REAL VOICE RECORDING ATTACHED ABOVE: Listen carefully to pronunciation, final consonants (/s/, /z/, /t/, /d/, /ed/), word stress, pauses, and intonation.'
      : 'NOTE: No audio attached, evaluate based on transcript only.',
    params.transcript?.trim() ? `TRANSCRIPT:\n"""\n${params.transcript.trim()}\n"""` : '',
    params.stretchText?.trim() ? `STRETCH VERSION:\n"""\n${params.stretchText.trim()}\n"""` : '',
    weaknessBlock
  ]
    .filter(Boolean)
    .join('\n');

  parts.push({ text: userPrompt });

  return callGeminiStructured({
    apiKey: params.apiKey,
    model: params.model,
    systemInstruction: buildStageSystemInstruction(params.stage, taskDesc),
    parts
  });
}

/** 3. Active Error Log: Verify learner's self-correction or Personal Sentence before saving */
export async function checkErrorLogSentence(params: {
  apiKey: string;
  model?: string;
  stage: StageId;
  tab: ErrorTab;
  wrongText: string;
  rightText: string;
  noteVi?: string;
}): Promise<AiGradeResult> {
  const userPrompt = [
    `ERROR LOG TAB: ${params.tab}`,
    params.wrongText.trim() ? `ORIGINAL / CONTEXT / OLD PHRASING: "${params.wrongText.trim()}"` : '',
    `LEARNER'S PROPOSED CORRECT FORM / SENTENCE: "${params.rightText.trim()}"`,
    params.noteVi?.trim() ? `LEARNER NOTE: ${params.noteVi.trim()}` : '',
    'Evaluate whether the learner’s proposed English sentence/fix is 100% grammatically accurate and natural. Put any remaining slip in mistakes (or empty array if perfect) and provide the cleanest natural sentence in improvedVersion.'
  ]
    .filter(Boolean)
    .join('\n');

  return callGeminiStructured({
    apiKey: params.apiKey,
    model: params.model,
    systemInstruction: buildStageSystemInstruction(
      params.stage,
      'Quick verification of a learner’s self-corrected English sentence or Personal Sentence before saving to their Error Log.'
    ),
    parts: [{ text: userPrompt }]
  });
}

/** 4. Strict Dictation: Explain why missed words were misheard (connected speech, weak forms, -s/-ed/a/an/the) */
export async function explainDictationMisses(params: {
  apiKey: string;
  model?: string;
  stage: StageId;
  expectedSentence: string;
  userTyped: string;
  missedWords: string[];
}): Promise<AiGradeResult> {
  const userPrompt = [
    `ACTUAL AUDIO SENTENCE: "${params.expectedSentence}"`,
    `LEARNER TYPED: "${params.userTyped}"`,
    `MISSED / WRONG WORDS: ${params.missedWords.join(', ')}`,
    'Briefly explain in Vietnamese WHY a Vietnamese learner misheard or mistyped these words (e.g., connected speech/linking, elision/dropped sounds, weak forms like a/the/of/to, or grammar clues like -s/-es/-ed/a/an/the). Keep it short, practical, and easy to remember.'
  ].join('\n');

  return callGeminiStructured({
    apiKey: params.apiKey,
    model: params.model,
    systemInstruction: buildStageSystemInstruction(
      params.stage,
      'Strict Dictation Listening Diagnosis. Explain listening & spelling traps concisely in Vietnamese. Put each key missed word/phrase in mistakes so the learner can 1-tap save to Error Log.'
    ),
    parts: [{ text: userPrompt }]
  });
}

/** 5. IELTS Idea Bank: Review logic & naturalness of the 3 collocations */
export async function reviewIdeaCard(params: {
  apiKey: string;
  model?: string;
  stage: StageId;
  topic: string;
  mainPoint: string;
  explanation: string;
  example: string;
  collocations: string[];
}): Promise<AiGradeResult> {
  const userPrompt = [
    `IELTS TOPIC: ${params.topic}`,
    `1. MAIN POINT: ${params.mainPoint}`,
    `2. EXPLANATION: ${params.explanation || '(empty)'}`,
    `3. EXAMPLE: ${params.example || '(empty)'}`,
    `4. 3 COLLOCATIONS: ${params.collocations.filter(Boolean).join(' | ') || '(empty)'}`,
    'Check: (a) Is the logic between Main Point -> Explanation -> Example clear and convincing for IELTS? (b) Are all 3 collocations genuinely natural English (not Vietnamese-English word-for-word translation or forced clichés)? Suggest sharper collocations/fixes in mistakes and an upgraded concise model idea in improvedVersion.'
  ].join('\n');

  return callGeminiStructured({
    apiKey: params.apiKey,
    model: params.model,
    systemInstruction: buildStageSystemInstruction(
      Math.max(2, params.stage) as StageId,
      'IELTS Idea Bank & Collocation Naturalness Reviewer.'
    ),
    parts: [{ text: userPrompt }]
  });
}
