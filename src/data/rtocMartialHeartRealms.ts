/**
 * RTOC Võ Đạo & Tâm Đạo (Martial & Heart-Tribe Realms)
 * Reserved dataset for the hidden Chinese (zh-hsk) track portal.
 * 100% static data — zero impact on active English/IELTS study tables.
 */

export interface MartialHeartStage {
  id: string;
  order: number;
  nameVi: string;
  hanzi?: string;
  swordQiNoteVi?: string;
  summaryVi: string;
  hskMapping: string;
}

export interface MartialHeartGroup {
  id: 'mortal-martial' | 'transcendence-three-heavens' | 'heart-three-steps' | 'martial-pinnacle';
  titleVi: string;
  subtitleVi: string;
  badgeVi: string;
  stages: MartialHeartStage[];
}

export const RTOC_MARTIAL_HEART_GROUPS: MartialHeartGroup[] = [
  {
    id: 'mortal-martial',
    titleVi: 'Phàm Võ (7 Bậc & Chuỗi Kiếm Khí)',
    subtitleVi: 'Luyện gân cốt, tụ kiếm khí thành tia, hóa cương thành cầu — nền tảng HSK 1 → HSK 3',
    badgeVi: '7 Bậc Phàm Võ',
    stages: [
      {
        id: 'mh-1',
        order: 1,
        nameVi: 'Tam Lưu',
        hanzi: '三流',
        summaryVi: 'Khởi bước nhập môn võ học, làm quen nét bút & thanh điệu chuẩn.',
        hskMapping: 'HSK 1 Sơ cấp'
      },
      {
        id: 'mh-2',
        order: 2,
        nameVi: 'Nhị Lưu',
        hanzi: '二流',
        summaryVi: 'Nội kình thông suốt, phản xạ giao tiếp căn bản rõ ràng.',
        hskMapping: 'HSK 1 → 2'
      },
      {
        id: 'mh-3',
        order: 3,
        nameVi: 'Nhất Lưu',
        hanzi: '一流',
        summaryVi: 'Chiêu thức thuần thục, đọc hiểu đoạn hội thoại ngắn tự nhiên.',
        hskMapping: 'HSK 2'
      },
      {
        id: 'mh-4',
        order: 4,
        nameVi: 'Tuyệt Đỉnh',
        hanzi: '絕頂',
        swordQiNoteVi: 'Kiếm Khí',
        summaryVi: 'Ngưng tụ Kiếm Khí — làm chủ cấu trúc câu & bộ thủ cốt lõi.',
        hskMapping: 'HSK 2 → 3'
      },
      {
        id: 'mh-5',
        order: 5,
        nameVi: 'Tam Hoa Tụ Đỉnh',
        hanzi: '三花聚頂',
        swordQiNoteVi: 'Kiếm Ti',
        summaryVi: 'Kiếm Khí tinh luyện thành Kiếm Ti sắc bén — nghe nói trôi chảy.',
        hskMapping: 'HSK 3'
      },
      {
        id: 'mh-6',
        order: 6,
        nameVi: 'Ngũ Khí Triều Nguyên',
        hanzi: '五氣朝元',
        swordQiNoteVi: 'Kiếm Cương',
        summaryVi: 'Kiếm Ti ngưng thực thành Kiếm Cương — đọc viết vững vàng.',
        hskMapping: 'HSK 3 → 4'
      },
      {
        id: 'mh-7',
        order: 7,
        nameVi: 'Đăng Phong Tạo Cực',
        hanzi: '登峰造極',
        swordQiNoteVi: 'Cương Cầu',
        summaryVi: 'Viên mãn Phàm Võ, kết thành Cương Cầu phá giới.',
        hskMapping: 'HSK 4'
      }
    ]
  },
  {
    id: 'transcendence-three-heavens',
    titleVi: 'Hiện Hóa — Việt Đạo Tam Thiên Cảnh',
    subtitleVi: 'Vượt qua phàm giới, dùng võ ý chạm tới thiên địa — lộ trình HSK 4 → HSK 5',
    badgeVi: 'Tam Thiên Cảnh',
    stages: [
      {
        id: 'mh-8',
        order: 8,
        nameVi: 'Việt Đạo Nhập Thiên',
        hanzi: '越道入天',
        summaryVi: 'Bước đầu nhập thiên, hiểu sâu sắc thái từ vựng và thành ngữ.',
        hskMapping: 'HSK 4+'
      },
      {
        id: 'mh-9',
        order: 9,
        nameVi: 'Việt Đạo Đạp Thiên',
        hanzi: '越道踏天',
        summaryVi: 'Đạp thiên nhi hành, diễn đạt lập luận sắc sảo và tự nhiên.',
        hskMapping: 'HSK 5'
      },
      {
        id: 'mh-10',
        order: 10,
        nameVi: 'Việt Đạo Toái Thiên',
        hanzi: '越道碎天',
        summaryVi: 'Phá toái thiên khung, nghe đọc tài liệu thực tế không vướng víu.',
        hskMapping: 'HSK 5+'
      }
    ]
  },
  {
    id: 'heart-three-steps',
    titleVi: 'Ngự Tiền Tam Bộ (Tâm Tộc)',
    subtitleVi: 'Ba bước tối thượng của Tâm Đạo — tinh luyện ý chí và ngôn ngữ chuẩn bản xứ',
    badgeVi: 'Tâm Tộc',
    stages: [
      {
        id: 'mh-11',
        order: 11,
        nameVi: 'Đệ Nhất Bộ — Tọa Thoát Lập Vong',
        hanzi: '坐脫立忘',
        summaryVi: 'Buông bỏ dịch word-by-word, tư duy trực tiếp bằng tiếng Trung.',
        hskMapping: 'HSK 6 Sơ'
      },
      {
        id: 'mh-12',
        order: 12,
        nameVi: 'Đệ Nhị Bộ — Hư Không Phân Toái',
        hanzi: '虛空分碎',
        summaryVi: 'Thấu suốt ngữ cảnh học thuật, cổ ngữ và văn phong trang trọng.',
        hskMapping: 'HSK 6 Trung'
      },
      {
        id: 'mh-13',
        order: 13,
        nameVi: 'Đệ Tam Bộ — Đoạn Thiên',
        hanzi: '斷天',
        swordQiNoteVi: 'Tam Thần Tính / Hoa Ưu Đàm Ba La',
        summaryVi: 'Khai nở Tam Thần Tính & Hoa Ưu Đàm Ba La, chạm ngưỡng toàn diện.',
        hskMapping: 'HSK 6 Cao'
      }
    ]
  },
  {
    id: 'martial-pinnacle',
    titleVi: 'Đỉnh Cao Hiện Hóa (Bậc 7)',
    subtitleVi: 'Cực hạn tuyệt đối của Võ Đạo & Tâm Đạo',
    badgeVi: 'Bậc 7 Tối Thượng',
    stages: [
      {
        id: 'mh-14',
        order: 14,
        nameVi: 'Võ Cực',
        hanzi: '武極',
        summaryVi: 'Hợp nhất Võ Đạo — Tâm Đạo — Ngôn Ngữ đạt cảnh giới tối thượng.',
        hskMapping: 'HSK 7–9'
      }
    ]
  }
];

export const RTOC_MARTIAL_HEART_TOTAL_STAGES = RTOC_MARTIAL_HEART_GROUPS.reduce(
  (sum, g) => sum + g.stages.length,
  0
);
