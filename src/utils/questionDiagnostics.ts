import type {
  IeltsQuestionType,
  ListeningQuestionType,
  QuestionTypeEntry,
  QuestionTypeStatRecord,
  ReadingQuestionType
} from '../types/models';

export interface QuestionTypeMeta {
  id: IeltsQuestionType;
  skill: 'reading' | 'listening';
  labelEn: string;
  labelVi: string;
  tipVi: string;
}

export const READING_QUESTION_TYPES: QuestionTypeMeta[] = [
  {
    id: 'tfng',
    skill: 'reading',
    labelEn: 'True / False / Not Given',
    labelVi: 'True / False / Not Given',
    tipVi: 'Phân biệt rõ FALSE (mâu thuẫn trực tiếp) với NOT GIVEN (không đề cập chi tiết so sánh).'
  },
  {
    id: 'ynng',
    skill: 'reading',
    labelEn: 'Yes / No / Not Given',
    labelVi: 'Yes / No / Not Given',
    tipVi: 'Bám sát quan điểm tác giả (claim/opinion), chú ý từ chỉ mức độ (always, partly, rarely).'
  },
  {
    id: 'matching-headings',
    skill: 'reading',
    labelEn: 'Matching Headings',
    labelVi: 'Matching Headings (Nối tiêu đề đoạn)',
    tipVi: 'Đọc ý chính cả đoạn (câu đầu + câu chuyển ý + câu cuối), tránh sập bẫy trùng từ khóa lẻ.'
  },
  {
    id: 'matching-info',
    skill: 'reading',
    labelEn: 'Matching Information',
    labelVi: 'Matching Information (Tìm đoạn chứa chi tiết)',
    tipVi: 'Làm sau các dạng khác để đã nắm bản đồ đoạn văn; tìm paraphrase của danh từ định vị.'
  },
  {
    id: 'reading-mcq',
    skill: 'reading',
    labelEn: 'Multiple Choice',
    labelVi: 'Multiple Choice (Trắc nghiệm Reading)',
    tipVi: 'Loại trừ đáp án cực đoan hoặc chỉ đúng một nửa; đối chiếu nguyên câu dẫn chứng trong bài.'
  },
  {
    id: 'summary-completion',
    skill: 'reading',
    labelEn: 'Summary / Sentence Completion',
    labelVi: 'Summary / Sentence Completion (Điền từ)',
    tipVi: 'Xác định loại từ cần điền (N/V/Adj) và kiểm tra kỹ giới hạn số từ (NO MORE THAN TWO WORDS).'
  },
  {
    id: 'diagram-flowchart',
    skill: 'reading',
    labelEn: 'Diagram / Flowchart',
    labelVi: 'Diagram / Flowchart (Sơ đồ / Quy trình)',
    tipVi: 'Định vị đoạn mô tả quy trình theo thứ tự bước, chú ý số ít/số nhiều và chính tả gốc.'
  }
];

export const LISTENING_QUESTION_TYPES: QuestionTypeMeta[] = [
  {
    id: 'form-note-table',
    skill: 'listening',
    labelEn: 'Form / Note / Table Completion',
    labelVi: 'Form / Note / Table Completion',
    tipVi: 'Dự đoán trước loại thông tin (số điện thoại, ngày tháng, danh từ số nhiều) và nghe kỹ âm cuối -s/-ed.'
  },
  {
    id: 'listening-mcq',
    skill: 'listening',
    labelEn: 'Multiple Choice',
    labelVi: 'Multiple Choice (Trắc nghiệm Listening)',
    tipVi: 'Cảnh giác bẫy tự sửa ý ("Actually...", "However...", "Used to...") — nghe trọn ý mới chốt.'
  },
  {
    id: 'map-plan-labeling',
    skill: 'listening',
    labelEn: 'Map / Plan Labeling',
    labelVi: 'Map / Plan Labeling (Bản đồ / Mặt bằng)',
    tipVi: 'Xác định ngay điểm xuất phát ("You are here") và các hướng la bàn/trái-phải trước khi audio chạy.'
  },
  {
    id: 'listening-matching',
    skill: 'listening',
    labelEn: 'Matching',
    labelVi: 'Matching (Nối thông tin Listening)',
    tipVi: 'Gạch chân từ khóa của từng đối tượng trong danh sách để bắt kịp paraphrase khi loa chuyển mục.'
  },
  {
    id: 'short-answer',
    skill: 'listening',
    labelEn: 'Short Answer',
    labelVi: 'Short Answer (Trả lời ngắn)',
    tipVi: 'Bắt đúng từ hỏi (Where / When / What / Why) và kiểm tra giới hạn số từ trước khi nộp.'
  }
];

export const ALL_QUESTION_TYPE_META: Record<IeltsQuestionType, QuestionTypeMeta> = [
  ...READING_QUESTION_TYPES,
  ...LISTENING_QUESTION_TYPES
].reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<IeltsQuestionType, QuestionTypeMeta>);

export function isReadingQuestionType(qt: IeltsQuestionType): qt is ReadingQuestionType {
  return ALL_QUESTION_TYPE_META[qt]?.skill === 'reading';
}

export function isListeningQuestionType(qt: IeltsQuestionType): qt is ListeningQuestionType {
  return ALL_QUESTION_TYPE_META[qt]?.skill === 'listening';
}

export function statRecordId(skill: 'reading' | 'listening', questionType: IeltsQuestionType): string {
  return `${skill}:${questionType}`;
}

export interface RankedQuestionDiagnostic {
  id: string;
  skill: 'reading' | 'listening';
  questionType: IeltsQuestionType;
  labelEn: string;
  labelVi: string;
  tipVi: string;
  totalQuestions: number;
  wrongQuestions: number;
  accuracyPct: number;
  sessionsCount: number;
}

/**
 * Computes per-question-type accuracy & returns the Top 3 weakest IELTS question types
 * (lowest accuracy first, breaking ties by highest wrong count).
 */
export function evaluateQuestionDiagnostics(records: QuestionTypeStatRecord[]): {
  reading: RankedQuestionDiagnostic[];
  listening: RankedQuestionDiagnostic[];
  topWeakest: RankedQuestionDiagnostic[];
} {
  const byKey = new Map(records.map((r) => [r.id, r]));

  const buildList = (metas: QuestionTypeMeta[]): RankedQuestionDiagnostic[] =>
    metas.map((meta) => {
      const rec = byKey.get(statRecordId(meta.skill, meta.id));
      const total = rec?.totalQuestions ?? 0;
      const wrong = Math.min(total, rec?.wrongQuestions ?? 0);
      const accuracyPct = total > 0 ? Math.round(((total - wrong) / total) * 100) : -1;
      return {
        id: statRecordId(meta.skill, meta.id),
        skill: meta.skill,
        questionType: meta.id,
        labelEn: meta.labelEn,
        labelVi: meta.labelVi,
        tipVi: meta.tipVi,
        totalQuestions: total,
        wrongQuestions: wrong,
        accuracyPct,
        sessionsCount: rec?.sessionsCount ?? 0
      };
    });

  const reading = buildList(READING_QUESTION_TYPES);
  const listening = buildList(LISTENING_QUESTION_TYPES);

  const attempted = [...reading, ...listening].filter((d) => d.totalQuestions > 0);
  const topWeakest = [...attempted]
    .sort((a, b) => a.accuracyPct - b.accuracyPct || b.wrongQuestions - a.wrongQuestions)
    .slice(0, 3);

  return { reading, listening, topWeakest };
}

/** Pure accumulator helper to merge a new practice session's breakdowns into existing stat records */
export function accumulateQuestionTypeStats(
  existing: QuestionTypeStatRecord[],
  entries: QuestionTypeEntry[],
  nowIso: string
): QuestionTypeStatRecord[] {
  const map = new Map(existing.map((r) => [r.id, { ...r }]));
  for (const entry of entries) {
    if (entry.totalCount <= 0) continue;
    const safeTotal = Math.max(1, Math.round(entry.totalCount));
    const safeWrong = Math.max(0, Math.min(safeTotal, Math.round(entry.wrongCount)));
    const id = statRecordId(entry.skill, entry.questionType);
    const cur = map.get(id);
    if (cur) {
      cur.totalQuestions += safeTotal;
      cur.wrongQuestions += safeWrong;
      cur.sessionsCount += 1;
      cur.updatedAt = nowIso;
    } else {
      map.set(id, {
        id,
        skill: entry.skill,
        questionType: entry.questionType,
        totalQuestions: safeTotal,
        wrongQuestions: safeWrong,
        sessionsCount: 1,
        updatedAt: nowIso
      });
    }
  }
  return Array.from(map.values());
}
