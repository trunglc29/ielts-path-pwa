import type { ErrorLogItem, ExternalLinkItem, MockScore } from '../types/models';

const now = new Date().toISOString();

export const SEED_ERROR_LOGS: ErrorLogItem[] = [
  {
    id: 'err-1',
    trackId: 'en-ielts',
    tab: 'mistake',
    wrongText: 'I visit my parents in the weekend',
    rightText: 'I visit my parents at the weekend / on the weekend',
    tag: 'Preposition',
    noteVi: 'Với "weekend" dùng "at the weekend" (Anh-Anh) hoặc "on the weekend" (Anh-Mỹ), KHÔNG dùng "in".',
    createdAt: now,
    reviewCount: 0
  },
  {
    id: 'err-2',
    trackId: 'en-ielts',
    tab: 'mistake',
    wrongText: 'Success depends of daily habits',
    rightText: 'Success depends on daily habits',
    tag: 'Preposition',
    noteVi: 'Động từ "depend" luôn đi với giới từ "on" (depend on), không dùng "of".',
    createdAt: now,
    reviewCount: 0
  },
  {
    id: 'err-3',
    trackId: 'en-ielts',
    tab: 'mistake',
    wrongText: 'We found many useful informations',
    rightText: 'We found a lot of useful information',
    tag: 'a/an/the',
    noteVi: '"information" là danh từ không đếm được — không thêm -s và không đi với "many".',
    createdAt: now,
    reviewCount: 0
  },
  {
    id: 'err-4',
    trackId: 'en-ielts',
    tab: 'mistake',
    wrongText: 'I make exercise every morning',
    rightText: 'I do exercise every morning',
    tag: 'Word Choice',
    noteVi: 'Collocation chuẩn cho luyện tập thể thao là "do exercise" / "work out" (không dùng "make exercise").',
    createdAt: now,
    reviewCount: 0
  },
  {
    id: 'err-5',
    trackId: 'en-ielts',
    tab: 'dictation',
    wrongText: 'enviroment',
    rightText: 'environment',
    tag: 'Spelling',
    noteVi: 'Chú ý chữ "n" ở giữa khi viết chủ đề IELTS Environment: en-vi-ron-ment.',
    createdAt: now,
    reviewCount: 0
  },
  {
    id: 'err-6',
    trackId: 'en-ielts',
    tab: 'chunk',
    wrongText: 'make steady progress',
    rightText: 'make steady progress (tiến bộ đều đặn)',
    tag: 'Word Choice',
    noteVi: 'Cụm collocation đắt giá cho cả IELTS Speaking lẫn Writing: "make steady progress".',
    createdAt: now,
    reviewCount: 0
  },
  {
    id: 'err-7',
    trackId: 'en-ielts',
    tab: 'sentence',
    wrongText: 'Câu mẫu cá nhân (Daily Routine)',
    rightText: 'On weekdays, I usually study English for forty minutes after dinner.',
    tag: 'Sentence Structure',
    noteVi: 'Dùng "On weekdays", Hiện tại đơn + "for forty minutes" cho thói quen hằng ngày.',
    createdAt: now,
    reviewCount: 0
  }
];

export const SEED_EXTERNAL_LINKS: ExternalLinkItem[] = [
  {
    id: 'link-dol',
    title: 'DOL English Tự học',
    subtitle: 'Nghe chép chính tả, Shadowing & Tin tức song ngữ',
    url: 'https://tuhoc.dolenglish.vn/',
    category: 'dictation-news',
    contexts: ['today', 'dictation', 'reading', 'speaking']
  },
  {
    id: 'link-dailydictation',
    title: 'DailyDictation',
    subtitle: 'Luyện nghe chép từng câu từ A2 → IELTS',
    url: 'https://dailydictation.com/',
    category: 'dictation-news',
    contexts: ['today', 'dictation']
  },
  {
    id: 'link-test-diag',
    title: 'YouPass / Study4 (Tự test chẩn đoán)',
    subtitle: 'Làm bài test Reading / Listening bấm giờ — tự sửa URL theo tài khoản của bạn',
    url: 'https://study4.com/',
    category: 'diagnostic-test',
    contexts: ['reading', 'progress']
  },
  {
    id: 'link-anki-pdf',
    title: 'AnkiWeb & Thư mục sách PDF cá nhân',
    subtitle: '4000 Words, English Grammar in Use, Cambridge Grammar (gắn link Drive của bạn)',
    url: 'https://ankiweb.net/',
    category: 'anki-pdf',
    contexts: ['vocab', 'grammar']
  },
  {
    id: 'link-nlm-reading',
    title: 'NotebookLM — Reading & Vocab',
    subtitle: 'Sổ ghi chú AI cho bài đọc & từ vựng (dán link notebook cá nhân của bạn)',
    url: 'https://notebooklm.google.com/',
    category: 'notebooklm',
    contexts: ['reading', 'vocab']
  },
  {
    id: 'link-nlm-grammar',
    title: 'NotebookLM — Grammar & Methods',
    subtitle: 'Sổ ghi chú AI tổng hợp ngữ pháp & phương pháp học',
    url: 'https://notebooklm.google.com/',
    category: 'notebooklm',
    contexts: ['grammar', 'progress']
  }
];

export const SEED_MOCK_SCORES: MockScore[] = [
  {
    id: 'mock-baseline',
    date: new Date().toISOString().slice(0, 10),
    label: 'Mốc khởi điểm (A2)',
    listening: 4.0,
    reading: 4.5,
    writing: 4.0,
    speaking: 4.0,
    overall: 4.0,
    note: 'Giai đoạn 1: củng cố nền tảng A2 → B1 trong 4–6 tuần đầu.'
  }
];

export const UPCOMING_ROADMAP_STAGES = [
  {
    stage: 2 as const,
    badge: 'Sắp mở — B1 → Band 6.0',
    title: 'Giai đoạn 2: Cầu nối IELTS Học thuật',
    unlockHint: 'Mở khóa sau khi vững Giai đoạn 1 (hoàn thành Book 1 + 4 nhóm ngữ pháp cốt lõi)',
    items: [
      {
        name: 'Cambridge Grammar for IELTS (25 Units)',
        detail: 'Chuyển từ ngữ pháp nền sang cấu trúc học thuật, mệnh đề phức, liên kết câu.'
      },
      {
        name: 'English Collocations in Use (Intermediate)',
        detail: 'Học cụm từ cố định theo các chủ đề IELTS cốt lõi (Education, Work, Health, Environment, Technology).'
      },
      {
        name: 'Luyện đề từng kỹ năng có bấm giờ',
        detail: 'Làm riêng từng Part Listening/Reading và phân tích kỹ bẫy paraphrase.'
      }
    ]
  },
  {
    stage: 3 as const,
    badge: 'Mục tiêu đích — Band 6.0 → IELTS 7.5',
    title: 'Giai đoạn 3: Tăng tốc & Hoàn thiện 7.5',
    unlockHint: 'Mở khóa khi đạt ổn định Band 6.0 trên bài tự test',
    items: [
      {
        name: 'Cambridge IELTS Practice Tests (15–19+)',
        detail: 'Luyện full test bấm giờ, phân tích sai số theo dạng câu hỏi.'
      },
      {
        name: 'Writing Task 1 & Task 2 (Band 7.0–7.5 Frameworks)',
        detail: 'Cấu trúc Overview sắc nét, lập luận mạch lạc, tránh lỗi mạo từ & hòa hợp chủ-vị.'
      },
      {
        name: 'Speaking Part 1–3 & Kho Paraphrase 7.5+',
        detail: 'Mở rộng ý tự nhiên, phát triển câu trả lời Part 3 có chiều sâu và cụm từ học thuật tự nhiên.'
      }
    ]
  }
];
