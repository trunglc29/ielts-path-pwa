import type { AcademicPhrase, LevelGateState, MaterialSource } from '../types/models';

const now = new Date().toISOString();

export const DEFAULT_LEVEL_GATE_STATE: LevelGateState = {
  id: 'singleton',
  stage2Override: false,
  stage3Override: false,
  stretch8Override: false,
  b1ChecklistIds: [],
  methodVideoIds: [],
  updatedAt: now
};

/** Stage 1 (A2 -> B1) focused 1-step-ahead capability checklist */
export const B1_CAPABILITY_CHECKLIST = [
  {
    id: 'b1-vocab',
    label: 'Nhớ chắc ít nhất 80% nhóm từ cốt lõi Book 1 (không chỉ nhận mặt chữ mà nghe hiểu & gõ đúng chính tả).'
  },
  {
    id: 'b1-tenses',
    label: 'Phân biệt tự nhiên Hiện tại đơn/tiếp diễn, Quá khứ đơn/tiếp diễn và Hiện tại hoàn thành trong câu kể hằng ngày.'
  },
  {
    id: 'b1-articles',
    label: 'Hạn chế tối đa lỗi quên a/an/the trước danh từ số ít và lỗi thêm "the" trước bữa ăn / khái niệm chung.'
  },
  {
    id: 'b1-dictation',
    label: 'Nghe chép chính tả bài A2+ → B1 đạt độ chính xác ≥80% ở tốc độ 1.0x mà không bỏ sót âm cuối.'
  },
  {
    id: 'b1-output',
    label: 'Tự nói 3–4 câu liên tục và viết đoạn 80–100 từ về thói quen, công việc, lịch ca rõ ý, ít lỗi căn bản.'
  }
];

/** Stage 2 Study4 / YouTube Method Checklist */
export const STAGE2_METHOD_VIDEOS = [
  {
    id: 'vid-tfng',
    skill: 'Reading',
    title: 'True / False / Not Given — Cách phân biệt False và Not Given không suy diễn',
    tipVi: 'Luôn đối chiếu từng từ khóa định lượng (always, only, most) trước khi chọn.'
  },
  {
    id: 'vid-headings',
    skill: 'Reading',
    title: 'Matching Headings — Đọc ý chính đoạn văn thay vì bắt từ khóa rời rạc',
    tipVi: 'Tự tóm tắt 1 câu ý chính của đoạn trước khi nhìn danh sách tiêu đề.'
  },
  {
    id: 'vid-completion',
    skill: 'Reading & Listening',
    title: 'Note / Form / Summary Completion — Dự đoán loại từ & giới hạn số từ',
    tipVi: 'Gạch chân giới hạn ONE WORD AND/OR A NUMBER ngay từ đầu để tránh mất điểm oan.'
  },
  {
    id: 'vid-mcq',
    skill: 'Listening',
    title: 'Multiple Choice & Distractors — Nhận diện bẫy đổi ý (however, actually, used to)',
    tipVi: 'Không vội chốt đáp án ngay khi nghe từ khớp đầu tiên; nghe hết câu chuyển ý.'
  },
  {
    id: 'vid-map',
    skill: 'Listening',
    title: 'Map & Diagram Labelling — Bộ từ vựng chỉ phương hướng (opposite, adjacent to, bend)',
    tipVi: 'Xác định điểm xuất phát ("You are here") trước khi băng chạy.'
  }
];

/** 80/20 Lean Material Guardrail: max 4 Active sources at Stage 1 */
export const SEED_MATERIAL_SOURCES: MaterialSource[] = [
  {
    id: 'mat-4000-b1',
    title: '4000 Essential English Words — Book 1',
    subtitle: 'Trụ cột từ vựng cốt lõi A2 → B1 (SRS trực tiếp trên app)',
    requiredStage: 1,
    status: 'active',
    category: 'vocab'
  },
  {
    id: 'mat-egu-core',
    title: 'English Grammar in Use (4 nhóm ưu tiên)',
    subtitle: 'Core Tenses, Articles, Relative Clauses, Modals & Passive',
    requiredStage: 1,
    status: 'active',
    category: 'grammar'
  },
  {
    id: 'mat-dol-dd',
    title: 'DOL English & DailyDictation',
    subtitle: 'Nghe chép chính tả, Shadowing & đọc tin ngắn A2+ → B1',
    requiredStage: 1,
    status: 'active',
    category: 'skills',
    url: 'https://tuhoc.dolenglish.vn/'
  },
  {
    id: 'mat-error-log',
    title: 'Sổ lỗi sai cá nhân (Active Error Log)',
    subtitle: 'Vòng lặp 4 bước Làm → Chữa → Học → Lặp lại 2 phút/ngày',
    requiredStage: 1,
    status: 'active',
    category: 'errors'
  },
  // Shelf / Locked materials to prevent 80/20 overload
  {
    id: 'mat-4000-b2',
    title: '4000 Essential English Words — Book 2',
    subtitle: 'Kệ chờ — Mở sau khi hoàn thành ≥80% Book 1',
    requiredStage: 2,
    status: 'shelf',
    category: 'vocab'
  },
  {
    id: 'mat-cam-grammar',
    title: 'Cambridge Grammar for IELTS (25 Units)',
    subtitle: 'Kệ chờ Stage 2 — Cầu nối ngữ pháp học thuật B1 → 6.0',
    requiredStage: 2,
    status: 'shelf',
    category: 'grammar'
  },
  {
    id: 'mat-collocations',
    title: 'English Collocations in Use (Intermediate)',
    subtitle: 'Kệ chờ Stage 2 — Cụm từ tự nhiên theo chủ đề IELTS',
    requiredStage: 2,
    status: 'shelf',
    category: 'vocab'
  },
  {
    id: 'mat-study4',
    title: 'Study4 & YouTube Method Practice Sets',
    subtitle: 'Kệ chờ Stage 2 — Luyện từng dạng bài Listening/Reading bấm giờ',
    requiredStage: 2,
    status: 'shelf',
    category: 'tests',
    url: 'https://study4.com/'
  },
  {
    id: 'mat-cam-tests',
    title: 'Cambridge IELTS Practice Tests (15–19+)',
    subtitle: 'Kệ chờ Stage 3 — Full test theo quy tắc 1 Test = 1 Deep Review',
    requiredStage: 3,
    status: 'shelf',
    category: 'tests'
  }
];

/** Stage 2 Natural Collocations & Stage 3 C1-C2 Academic Phrasing Lab */
export const SEED_ACADEMIC_PHRASES: AcademicPhrase[] = [
  // Stage 2: Natural Collocations (5.0 -> 6.0)
  {
    id: 'col-1',
    trackId: 'en-ielts',
    requiredStage: 2,
    category: 'collocation',
    phrase: 'strike a balance between A and B',
    meaningVi: 'cân bằng giữa A và B',
    example: 'Young professionals often struggle to strike a balance between career growth and personal rest.',
    naturalNoteVi: 'Cụm tự nhiên, dễ dùng cho chủ đề Work/Life thay vì dịch từng chữ "balance work and life".',
    usageCount: 0,
    createdAt: now
  },
  {
    id: 'col-2',
    trackId: 'en-ielts',
    requiredStage: 2,
    category: 'collocation',
    phrase: 'play a vital role in',
    meaningVi: 'đóng vai trò thiết yếu trong',
    example: 'Consistent daily sleep plays a vital role in maintaining concentration.',
    naturalNoteVi: 'Dùng thay cho "is very important for" ở Writing Task 2 và Speaking Part 3.',
    usageCount: 0,
    createdAt: now
  },
  {
    id: 'col-3',
    trackId: 'en-ielts',
    requiredStage: 2,
    category: 'collocation',
    phrase: 'ease traffic congestion',
    meaningVi: 'giảm ùn tắc giao thông',
    example: 'Expanding public bus routes can significantly ease traffic congestion.',
    naturalNoteVi: 'Tự nhiên hơn hẳn cụm dịch từng chữ "reduce traffic jam".',
    usageCount: 0,
    createdAt: now
  },
  {
    id: 'col-4',
    trackId: 'en-ielts',
    requiredStage: 2,
    category: 'collocation',
    phrase: 'have a detrimental effect on',
    meaningVi: 'có tác động tiêu cực tới',
    example: 'Excessive screen time before bed has a detrimental effect on sleep quality.',
    naturalNoteVi: 'Rõ nghĩa và trang trọng hơn "bad effect on"; tránh lạm dụng thành ngữ rườm rà.',
    usageCount: 0,
    createdAt: now
  },
  // Stage 3: C1-C2 Academic Vocab & Natural Phrasing Lab (6.0 -> 7.5)
  {
    id: 'acad-1',
    trackId: 'en-ielts',
    requiredStage: 3,
    category: 'academic-c1c2',
    phrase: 'alleviate the burden on',
    meaningVi: 'giảm bớt gánh nặng lên',
    example: 'Preventive healthcare can alleviate the financial burden on public hospitals.',
    naturalNoteVi: 'Dùng tự nhiên trong chủ đề y tế, ngân sách, hạ tầng — tránh nhồi nhét idiom gượng ép.',
    usageCount: 0,
    createdAt: now
  },
  {
    id: 'acad-2',
    trackId: 'en-ielts',
    requiredStage: 3,
    category: 'academic-c1c2',
    phrase: 'be disproportionately affected by',
    meaningVi: 'chịu ảnh hưởng nặng nề hơn một cách không tương xứng bởi',
    example: 'Low-income households are disproportionately affected by rising energy prices.',
    naturalNoteVi: 'Cụm sắc bén cho lập luận Band 7.5+ Task 2; chỉ dùng khi thực sự có sự chênh lệch rõ.',
    usageCount: 0,
    createdAt: now
  },
  {
    id: 'acad-3',
    trackId: 'en-ielts',
    requiredStage: 3,
    category: 'academic-c1c2',
    phrase: 'yield tangible benefits',
    meaningVi: 'mang lại lợi ích rõ rệt, đo lường được',
    example: 'Investing in vocational training yields tangible benefits for regional economies.',
    naturalNoteVi: 'Thay thế tinh gọn cho "bring real good results" mà vẫn tự nhiên.',
    usageCount: 0,
    createdAt: now
  },
  {
    id: 'acad-4',
    trackId: 'en-ielts',
    requiredStage: 3,
    category: 'academic-c1c2',
    phrase: 'stem largely from',
    meaningVi: 'bắt nguồn phần lớn từ',
    example: 'Urban air pollution stems largely from outdated transport infrastructure.',
    naturalNoteVi: 'Diễn đạt nguyên nhân mạch lạc, tự nhiên ở Band 7.0–7.5 thay vì lặp lại "is caused by".',
    usageCount: 0,
    createdAt: now
  }
];

export const BAND_DESCRIPTORS_STAGE2 = [
  {
    code: 'TR / TA',
    name: 'Task Response / Achievement',
    band5: 'Trả lời được đề nhưng ý còn chung chung, đôi khi lạc trọng tâm hoặc thiếu dẫn chứng cụ thể.',
    band6: 'Trả lời đủ mọi phần của đề bài, lập trường rõ ràng và có phát triển ý chính hợp lý.'
  },
  {
    code: 'CC',
    name: 'Coherence & Cohesion',
    band5: 'Có chia đoạn nhưng nối ý còn máy móc, lặp từ nối (Firstly, Moreover) hoặc chưa rõ mạch.',
    band6: 'Sắp xếp ý mạch lạc, mỗi đoạn 1 trọng tâm rõ, dùng từ nối và đại từ tham chiếu tự nhiên.'
  },
  {
    code: 'LR',
    name: 'Lexical Resource',
    band5: 'Từ vựng đủ diễn đạt ý cơ bản nhưng hay lặp từ và mắc lỗi chọn từ/chính tả.',
    band6: 'Dùng được từ vựng theo chủ đề & collocations tự nhiên (tránh dịch Việt-Anh), ít lỗi gây hiểu nhầm.'
  },
  {
    code: 'GRA',
    name: 'Grammatical Range & Accuracy',
    band5: 'Chủ yếu câu đơn, hay sai mạo từ (a/an/the), chia động từ và câu phức còn lúng túng.',
    band6: 'Kết hợp hài hòa câu đơn và câu phức (mệnh đề quan hệ, câu bị động, because/although), lỗi nhỏ không cản trở hiểu.'
  }
];

export const BAND_DESCRIPTORS_FULL = [
  {
    code: 'TR',
    name: 'Task Response / Achievement',
    levels: {
      6.0: 'Trả lời đủ yêu cầu đề, lập trường rõ nhưng phần giải thích đôi chỗ chưa thật sâu.',
      7.0: 'Phát triển ý rõ ràng, có ví dụ cụ thể hỗ trợ trực tiếp cho luận điểm.',
      7.5: 'Lập luận sắc nét, nhất quán từ mở bài đến kết bài, không có ý thừa hay khái quát quá đà.',
      8.0: 'Trả lời toàn diện, sắc thái tinh tế, phát triển ý sâu và thuyết phục cao.'
    }
  },
  {
    code: 'CC',
    name: 'Coherence & Cohesion',
    levels: {
      6.0: 'Mạch văn dễ theo dõi, dùng từ nối khá đúng nhưng đôi khi hơi lộ hoặc lặp.',
      7.0: 'Chuyển ý mượt, mỗi đoạn có câu chủ đề rõ, sử dụng linh hoạt các phép tham chiếu.',
      7.5: 'Liên kết tự nhiên hầu như không gượng ép, cấu trúc đoạn gọn chặt.',
      8.0: 'Dòng chảy ý tưởng liền mạch tự nhiên như người viết thành thạo, chia đoạn chuẩn xác.'
    }
  },
  {
    code: 'LR',
    name: 'Lexical Resource',
    levels: {
      6.0: 'Đủ vốn từ chủ đề và paraphrase cơ bản; còn vài chỗ chọn từ chưa thật tự nhiên.',
      7.0: 'Dùng chính xác nhiều collocation học thuật tự nhiên, ít sai hình thái từ.',
      7.5: 'Từ vựng linh hoạt, sắc thái chính xác, tránh hoàn toàn idiom sáo rỗng gượng ép.',
      8.0: 'Diễn đạt tinh tế, chính xác cao về ngữ cảnh và sắc thái học thuật.'
    }
  },
  {
    code: 'GRA',
    name: 'Grammatical Range & Accuracy',
    levels: {
      6.0: 'Dùng được câu phức nhưng vẫn rải rác lỗi mạo từ, giới từ hoặc chia động từ.',
      7.0: 'Đa số câu hoàn toàn sạch lỗi (error-free sentences), dùng câu phức tự nhiên.',
      7.5: 'Kiểm soát chắc cấu trúc phức (đảo ngữ nhẹ, mệnh đề phân từ, mệnh đề quan hệ), rất hiếm lỗi nhỏ.',
      8.0: 'Đa dạng cấu trúc tự nhiên, hầu như không có lỗi ngữ pháp hay dấu câu.'
    }
  }
];
