import type { QuestNodeDefinition, QuestNodeProgress, StageId } from '../types/models';

export interface QuestChapterMeta {
  chapter: StageId;
  nameVi: string;
  nameEn: string;
  bandLabel: string;
  levelRange: string;
  summaryVi: string;
  summaryEn: string;
}

export const QUEST_CHAPTERS: QuestChapterMeta[] = [
  {
    chapter: 1,
    nameVi: 'Chương 1 — Rừng Nền Tảng',
    nameEn: 'Chapter 1 — Foundation Woods',
    bandLabel: 'A2 → B1',
    levelRange: 'Lv. 1–60',
    summaryVi: '30 Unit 4000 Words Book 1, 4 nhóm Grammar cốt lõi, 6 nhóm IPA/Strict Dictation & Boss (Lan can 80/20 ≤ 4 nguồn Active).',
    summaryEn: '4000 Words Book 1 (30 Units), 4 Core Grammar groups, 6 IPA/Strict Dictation drills & Bosses (80/20 ≤ 4 Active sources).'
  },
  {
    chapter: 2,
    nameVi: 'Chương 2 — Thành Trì 6.0',
    nameEn: 'Chapter 2 — Citadel 6.0',
    bandLabel: 'B1 → 6.0',
    levelRange: 'Lv. 61–120',
    summaryVi: '4000 Words Book 2, Cambridge Grammar (25 Units), Collocations in Use, Study4 Method Hub, Speed Reading WPM & Band 5.0→6.0.',
    summaryEn: '4000 Words Book 2, Cambridge Grammar (25 Units), Collocations in Use, Study4 Method Hub, Speed Reading WPM & Band 5.0→6.0.'
  },
  {
    chapter: 3,
    nameVi: 'Chương 3 — Đỉnh 7.5',
    nameEn: 'Chapter 3 — Summit 7.5',
    bandLabel: '6.0 → 7.5+',
    levelRange: 'Lv. 121–180+',
    summaryVi: 'Writing Task 1 Visual Lab & Task 2, Safe→Stretch Editor, C1–C2 Natural Phrasing, Full Timed Exams (1 Test = 1 Deep Review) & cổng 8.0 Stretch.',
    summaryEn: 'Task 1 Visual Lab & Task 2, Safe→Stretch Editor, C1–C2 Natural Phrasing, Full Timed Exams (1 Test = 1 Deep Review) & 8.0 Stretch.'
  }
];

export const QUEST_NODES: QuestNodeDefinition[] = [
  // ============== CHAPTER 1: RỪNG NỀN TẢNG (A2 -> B1 | Lv. 1–60) ==============
  {
    id: 'q-ch1-01',
    chapter: 1,
    order: 1,
    levelNumber: 1,
    kind: 'vocab',
    titleVi: '4000 Words · Book 1 Unit 1',
    titleEn: '4000 Words · Book 1 Unit 1',
    subtitleVi: '20 từ lõi đầu tiên + Hardcore Cloze FSRS',
    subtitleEn: 'First 20 core words + Hardcore Cloze FSRS',
    route: '/vocab'
  },
  {
    id: 'q-ch1-02',
    chapter: 1,
    order: 2,
    levelNumber: 5,
    kind: 'grammar',
    titleVi: 'Grammar Nhóm 1 · Core Tenses',
    titleEn: 'Grammar Group 1 · Core Tenses',
    subtitleVi: 'Units 1–6 & 13–14 · 100% bài tập + Re-drill + đoạn 50–80 từ',
    subtitleEn: 'Units 1–6 & 13–14 · 100% drills + Re-drill + 50–80w output',
    route: '/grammar',
    refId: 'gram-g1-tenses'
  },
  {
    id: 'q-ch1-03',
    chapter: 1,
    order: 3,
    levelNumber: 9,
    kind: 'ipa',
    titleVi: 'IPA Lab · Âm cuối & Nguyên âm dài–ngắn',
    titleEn: 'IPA Lab · Final Sounds & Vowel Pairs',
    subtitleVi: 'Khắc phục /s/, /z/, /t/, /d/, /iː/–/ɪ/ kèm ghi âm so sánh',
    subtitleEn: 'Fix /s/, /z/, /t/, /d/, /iː/–/ɪ/ with voice comparison',
    route: '/practice?tab=ipa'
  },
  {
    id: 'q-ch1-04',
    chapter: 1,
    order: 4,
    levelNumber: 13,
    kind: 'dictation',
    titleVi: 'Strict Dictation · Bài 1 & 2',
    titleEn: 'Strict Dictation · Lessons 1 & 2',
    subtitleVi: 'Chép chặt -s/-es, -ed, a/an/the & đẩy lỗi sang Error Log',
    subtitleEn: 'Strict -s/-es, -ed, a/an/the check & log errors',
    route: '/practice?tab=dictation'
  },
  {
    id: 'q-ch1-05',
    chapter: 1,
    order: 5,
    levelNumber: 17,
    kind: 'vocab',
    titleVi: '4000 Words · Book 1 Unit 2–5',
    titleEn: '4000 Words · Book 1 Units 2–5',
    subtitleVi: 'Củng cố FSRS Retention 92% & Contextual Capture',
    subtitleEn: 'Build 92% FSRS retention & contextual capture',
    route: '/vocab'
  },
  {
    id: 'q-ch1-boss-1',
    chapter: 1,
    order: 6,
    levelNumber: 20,
    kind: 'boss',
    isBoss: true,
    titleVi: 'BOSS 1 · Cửa Rừng A2+',
    titleEn: 'BOSS 1 · A2+ Forest Gate',
    subtitleVi: 'Kiểm tra chẩn đoán Thì + Mạo từ & chữa sạch Error Log (4 bước)',
    subtitleEn: 'Core Tenses & Articles diagnostic + 4-step error review',
    route: '/grammar'
  },
  {
    id: 'q-ch1-07',
    chapter: 1,
    order: 7,
    levelNumber: 25,
    kind: 'grammar',
    titleVi: 'Grammar Nhóm 2 · Articles (a/an/the)',
    titleEn: 'Grammar Group 2 · Articles (a/an/the)',
    subtitleVi: 'Units 69–78 · Chặn đứng lỗi thiếu mạo từ của người Việt',
    subtitleEn: 'Units 69–78 · Eliminate missing-article mistakes',
    route: '/grammar',
    refId: 'gram-g2-articles'
  },
  {
    id: 'q-ch1-08',
    chapter: 1,
    order: 8,
    levelNumber: 30,
    kind: 'reading',
    titleVi: 'Reading Ngữ cảnh · Bài đọc A2+ → B1',
    titleEn: 'Contextual Reading · A2+ → B1 Passages',
    subtitleVi: 'Đọc hiểu + chạm lưu từ mới kèm nguyên câu ngữ cảnh gốc',
    subtitleEn: 'Comprehension + save tapped words with full sentence context',
    route: '/practice?tab=reading'
  },
  {
    id: 'q-ch1-09',
    chapter: 1,
    order: 9,
    levelNumber: 34,
    kind: 'speaking',
    titleVi: 'Speaking Pressure · 30s–45s No-Script',
    titleEn: 'Speaking Pressure · 30s–45s No-Script',
    subtitleVi: 'Ẩn bài mẫu, nói liên tục đo WPM + gửi AI sửa lỗi cơ bản',
    subtitleEn: 'Model hidden, speak fluently with WPM & Stage 1 AI check',
    route: '/practice?tab=speaking'
  },
  {
    id: 'q-ch1-10',
    chapter: 1,
    order: 10,
    levelNumber: 38,
    kind: 'vocab',
    titleVi: '4000 Words · Book 1 Units 6–15',
    titleEn: '4000 Words · Book 1 Units 6–15',
    subtitleVi: 'Nạp CSV Anki + giữ HP Kiến thức ≥ 85%',
    subtitleEn: 'Import Anki CSV + keep Memory Shield HP ≥ 85%',
    route: '/vocab'
  },
  {
    id: 'q-ch1-11',
    chapter: 1,
    order: 11,
    levelNumber: 42,
    kind: 'grammar',
    titleVi: 'Grammar Nhóm 3 · Relative Clauses',
    titleEn: 'Grammar Group 3 · Relative Clauses',
    subtitleVi: 'Units 92–96 (who, which, that, whose, where) + Re-drill 100%',
    subtitleEn: 'Units 92–96 (who, which, that, whose, where) + 100% Re-drill',
    route: '/grammar',
    refId: 'gram-g3-relatives'
  },
  {
    id: 'q-ch1-boss-2',
    chapter: 1,
    order: 12,
    levelNumber: 46,
    kind: 'boss',
    isBoss: true,
    titleVi: 'BOSS 2 · Thử thách Strict Dictation 1.15x',
    titleEn: 'BOSS 2 · Strict Dictation 1.15x Trial',
    subtitleVi: 'Chép chính tả tốc độ 1.15x đạt ≥85% + hoàn tất đủ 4 bước',
    subtitleEn: 'Score ≥85% at 1.15x Strict Dictation + complete 4-step loop',
    route: '/practice?tab=dictation'
  },
  {
    id: 'q-ch1-13',
    chapter: 1,
    order: 13,
    levelNumber: 50,
    kind: 'grammar',
    titleVi: 'Grammar Nhóm 4 · Modals & Passive',
    titleEn: 'Grammar Group 4 · Modals & Passive',
    subtitleVi: 'Units 26–33 & 42–44 · Hoàn tất trọn bộ 4 nhóm lõi Stage 1',
    subtitleEn: 'Units 26–33 & 42–44 · Complete all 4 core Stage 1 groups',
    route: '/grammar',
    refId: 'gram-g4-modals-passive'
  },
  {
    id: 'q-ch1-14',
    chapter: 1,
    order: 14,
    levelNumber: 54,
    kind: 'writing',
    titleVi: 'Writing Nền tảng · Đoạn ngắn chuẩn xác',
    titleEn: 'Foundation Writing · Accurate Paragraphs',
    subtitleVi: 'Viết đoạn 60–100 chữ + soi checklist + Prompt AI A2→B1',
    subtitleEn: 'Write 60–100w + self-edit checklist + Stage 1 AI feedback',
    route: '/practice?tab=writing'
  },
  {
    id: 'q-ch1-15',
    chapter: 1,
    order: 15,
    levelNumber: 57,
    kind: 'vocab',
    titleVi: '4000 Words · Book 1 Units 16–30',
    titleEn: '4000 Words · Book 1 Units 16–30',
    subtitleVi: 'Chạm mốc ≥80% Book 1 & dọn sạch thẻ Leech',
    subtitleEn: 'Reach ≥80% Book 1 & clear all Leech cards',
    route: '/vocab'
  },
  {
    id: 'q-ch1-boss-final',
    chapter: 1,
    order: 16,
    levelNumber: 60,
    kind: 'boss',
    isBoss: true,
    titleVi: 'BOSS CUỐI CHƯƠNG 1 · Mở Cổng Thành Trì 6.0',
    titleEn: 'CHAPTER 1 FINAL BOSS · Citadel 6.0 Gate',
    subtitleVi: 'Tự test Diagnostic ≥ Band 4.5 (hoặc Study4 ≥ 50%) để mở Chương 2!',
    subtitleEn: 'Log Diagnostic ≥ Band 4.5 (or Study4 ≥ 50%) to unlock Chapter 2!',
    route: '/progress'
  },

  // ============== CHAPTER 2: THÀNH TRÌ 6.0 (B1 -> 6.0 | Lv. 61–120) ==============
  {
    id: 'q-ch2-01',
    chapter: 2,
    order: 1,
    levelNumber: 65,
    kind: 'vocab',
    titleVi: '4000 Words · Book 2 + Collocations',
    titleEn: '4000 Words · Book 2 + Collocations',
    subtitleVi: 'Mở khóa Book 2 & Sổ Collocations in Use tự nhiên',
    subtitleEn: 'Unlock Book 2 & Natural English Collocations in Use',
    route: '/vocab'
  },
  {
    id: 'q-ch2-02',
    chapter: 2,
    order: 2,
    levelNumber: 75,
    kind: 'grammar',
    titleVi: 'Cambridge Grammar for IELTS (25 Units)',
    titleEn: 'Cambridge Grammar for IELTS (25 Units)',
    subtitleVi: 'Nâng cấp câu phức học thuật + nạp JSON theo tiến độ',
    subtitleEn: 'Academic complex structures + JSON unit expansion',
    route: '/grammar'
  },
  {
    id: 'q-ch2-03',
    chapter: 2,
    order: 3,
    levelNumber: 85,
    kind: 'reading',
    titleVi: 'Speed Reading WPM & Study4 Method Hub',
    titleEn: 'Speed Reading WPM & Study4 Method Hub',
    subtitleVi: 'Đo tốc độ đọc ~200 WPM + T/F/NG, Matching Headings',
    subtitleEn: 'Hit ~200 WPM + T/F/NG, Matching Headings strategies',
    route: '/practice?tab=reading'
  },
  {
    id: 'q-ch2-04',
    chapter: 2,
    order: 4,
    levelNumber: 95,
    kind: 'dictation',
    titleVi: 'Exam Listening (1-Play Lock) · 1.25x',
    titleEn: 'Exam Listening (1-Play Lock) · 1.25x',
    subtitleVi: 'Khóa tua lại nghe đúng 1 lượt như phòng thi thật',
    subtitleEn: 'No-rewind single-play exam simulation',
    route: '/practice?tab=dictation'
  },
  {
    id: 'q-ch2-05',
    chapter: 2,
    order: 5,
    levelNumber: 105,
    kind: 'speaking',
    titleVi: 'IELTS Part 2 Pressure (1m Prep → 2m Speak)',
    titleEn: 'IELTS Part 2 Pressure (1m Prep → 2m Speak)',
    subtitleVi: '15 từ khóa tự làm mờ sau 1 phút → nói liên tục 2 phút',
    subtitleEn: '15 keywords auto-blur after 1m → 2m continuous speech',
    route: '/practice?tab=speaking'
  },
  {
    id: 'q-ch2-boss-final',
    chapter: 2,
    order: 6,
    levelNumber: 120,
    kind: 'boss',
    isBoss: true,
    titleVi: 'BOSS CUỐI CHƯƠNG 2 · Chinh phục Band 6.0',
    titleEn: 'CHAPTER 2 FINAL BOSS · Band 6.0 Gate',
    subtitleVi: 'Hoàn thành 5 phiếu chữa đề Stage 2 + Diagnostic ≥ 6.0 mở Chương 3',
    subtitleEn: 'Complete 5 Stage 2 review sheets + Diagnostic ≥ 6.0 for Chapter 3',
    route: '/progress'
  },

  // ============== CHAPTER 3: ĐỈNH 7.5 (6.0 -> 7.5+ | Lv. 121–180+) ==============
  {
    id: 'q-ch3-01',
    chapter: 3,
    order: 1,
    levelNumber: 130,
    kind: 'writing',
    titleVi: 'Task 1 Visual Lab (20m · ≥150w)',
    titleEn: 'Task 1 Visual Lab (20m · ≥150w)',
    subtitleVi: 'Dán ảnh Chart/Map/Process + Strict AI Examiner Prompt',
    subtitleEn: 'Paste Chart/Map/Process + Strict AI Examiner grading',
    route: '/practice?tab=writing'
  },
  {
    id: 'q-ch3-02',
    chapter: 3,
    order: 2,
    levelNumber: 142,
    kind: 'writing',
    titleVi: 'Task 2 Safe → Stretch Editor (40m · ≥250w)',
    titleEn: 'Task 2 Safe → Stretch Editor (40m · ≥250w)',
    subtitleVi: 'Thoát vùng an toàn bằng 2 ô song song + Idea Bank 10 chủ đề',
    subtitleEn: 'Push past safe zone with dual-pane editor + 10-topic Idea Bank',
    route: '/practice?tab=writing'
  },
  {
    id: 'q-ch3-03',
    chapter: 3,
    order: 3,
    levelNumber: 155,
    kind: 'vocab',
    titleVi: 'C1–C2 Natural Phrasing Lab',
    titleEn: 'C1–C2 Natural Phrasing Lab',
    subtitleVi: 'Áp dụng collocation học thuật tự nhiên, không nhồi idiom gượng',
    subtitleEn: 'Natural academic collocations without forced idioms',
    route: '/progress'
  },
  {
    id: 'q-ch3-04',
    chapter: 3,
    order: 4,
    levelNumber: 168,
    kind: 'reading',
    titleVi: 'Full Timed Exam (1 Test = 1 Deep Review)',
    titleEn: 'Full Timed Exam (1 Test = 1 Deep Review)',
    subtitleVi: 'Chữa sâu từng bẫy paraphrase & âm cuối trước khi mở đề mới',
    subtitleEn: 'Deep review every paraphrase & final-sound miss before next test',
    route: '/progress'
  },
  {
    id: 'q-ch3-boss-final',
    chapter: 3,
    order: 5,
    levelNumber: 180,
    kind: 'boss',
    isBoss: true,
    titleVi: 'BOSS ĐỈNH 7.5 · Chạm Đỉnh IELTS & Cổng 8.0 Stretch',
    titleEn: 'SUMMIT 7.5 BOSS · IELTS 7.5 & 8.0 Stretch Gate',
    subtitleVi: 'Đạt Diagnostic ≥ 7.0–7.5 toàn diện 4 kỹ năng — mở tầm nhìn 8.0 Stretch',
    subtitleEn: 'Hit Diagnostic ≥ 7.0–7.5 across 4 skills — unlock 8.0 Stretch',
    route: '/progress'
  }
];

export function buildInitialQuestProgress(nowIso = new Date().toISOString()): QuestNodeProgress[] {
  return QUEST_NODES.map((node, idx) => ({
    id: node.id,
    chapter: node.chapter,
    order: node.order,
    status: idx === 0 ? 'active' : node.chapter === 1 ? 'locked' : 'locked',
    stars: 0,
    updatedAt: nowIso
  }));
}
