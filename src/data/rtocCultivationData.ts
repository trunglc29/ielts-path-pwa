import type { QuestNodeDefinition, StageId } from '../types/models';

export type CultivationTierGroup = 'tieu-canh' | 'trung-canh' | 'dai-canh' | 'sieu-viet';

export interface CultivationRealmDef {
  index: number; // 1..17
  id: string;
  nameVi: string;
  nameEn: string;
  group: CultivationTierGroup;
  groupLabelVi: string;
  groupLabelEn: string;
  minLv: number;
  maxLv: number;
  bandLabel: string;
  visualTier: 1 | 2 | 3 | 4 | 5 | 6;
  isExpansion?: boolean;
}

/**
 * 17 Immortal Cultivation Realms (RTOC) mapped across Active Level 1 – 999:
 * - Tiểu Cảnh (Lv. 1–100 · Stage 1 · A2 → B1): 5 realms
 * - Trung Cảnh (Lv. 101–400 · Stage 2 · B1 → 6.5): 5 realms
 * - Đại Cảnh — Chân Tiên (Lv. 401–600 · Stage 3 · 6.5 → 7.5 — Main Goal): 4 realms
 * - Đỉnh Tiên Đạo & Siêu Việt (Lv. 601–999 · Expansion 7.5 → 9.0): 3 realms
 */
export const RTOC_IMMORTAL_REALMS: CultivationRealmDef[] = [
  // 1. Tiểu Cảnh (Lv. 1–100 · Stage 1 · A2 → B1)
  {
    index: 1,
    id: 'luyen-khi',
    nameVi: 'Luyện Khí',
    nameEn: 'Qi Refining',
    group: 'tieu-canh',
    groupLabelVi: 'Tiểu Cảnh · A2 → B1',
    groupLabelEn: 'Minor Realm · A2 → B1',
    minLv: 1,
    maxLv: 20,
    bandLabel: 'A2',
    visualTier: 1
  },
  {
    index: 2,
    id: 'truc-khi',
    nameVi: 'Trúc Khí',
    nameEn: 'Qi Building',
    group: 'tieu-canh',
    groupLabelVi: 'Tiểu Cảnh · A2 → B1',
    groupLabelEn: 'Minor Realm · A2 → B1',
    minLv: 21,
    maxLv: 40,
    bandLabel: 'A2+',
    visualTier: 1
  },
  {
    index: 3,
    id: 'ket-dan',
    nameVi: 'Kết Đan',
    nameEn: 'Core Formation',
    group: 'tieu-canh',
    groupLabelVi: 'Tiểu Cảnh · A2 → B1',
    groupLabelEn: 'Minor Realm · A2 → B1',
    minLv: 41,
    maxLv: 60,
    bandLabel: 'A2+ → B1',
    visualTier: 1
  },
  {
    index: 4,
    id: 'nguyen-anh',
    nameVi: 'Nguyên Anh',
    nameEn: 'Nascent Soul',
    group: 'tieu-canh',
    groupLabelVi: 'Tiểu Cảnh · A2 → B1',
    groupLabelEn: 'Minor Realm · A2 → B1',
    minLv: 61,
    maxLv: 80,
    bandLabel: 'B1',
    visualTier: 2
  },
  {
    index: 5,
    id: 'thien-tuong',
    nameVi: 'Thiên Tượng',
    nameEn: 'Heavenly Being',
    group: 'tieu-canh',
    groupLabelVi: 'Tiểu Cảnh · A2 → B1',
    groupLabelEn: 'Minor Realm · A2 → B1',
    minLv: 81,
    maxLv: 100,
    bandLabel: 'B1 (5.0)',
    visualTier: 2
  },

  // 2. Trung Cảnh (Lv. 101–400 · Stage 2 · B1 → 6.5)
  {
    index: 6,
    id: 'tu-truc',
    nameVi: 'Tứ Trục',
    nameEn: 'Four-Axis',
    group: 'trung-canh',
    groupLabelVi: 'Trung Cảnh · B1 → 6.5',
    groupLabelEn: 'Middle Realm · B1 → 6.5',
    minLv: 101,
    maxLv: 160,
    bandLabel: '5.0 → 5.5',
    visualTier: 2
  },
  {
    index: 7,
    id: 'hop-the',
    nameVi: 'Hợp Thể',
    nameEn: 'Integration',
    group: 'trung-canh',
    groupLabelVi: 'Trung Cảnh · B1 → 6.5',
    groupLabelEn: 'Middle Realm · B1 → 6.5',
    minLv: 161,
    maxLv: 220,
    bandLabel: '5.5',
    visualTier: 3
  },
  {
    index: 8,
    id: 'toai-tinh',
    nameVi: 'Toái Tinh',
    nameEn: 'Star Shattering',
    group: 'trung-canh',
    groupLabelVi: 'Trung Cảnh · B1 → 6.5',
    groupLabelEn: 'Middle Realm · B1 → 6.5',
    minLv: 221,
    maxLv: 280,
    bandLabel: '6.0',
    visualTier: 3
  },
  {
    index: 9,
    id: 'thanh-khi',
    nameVi: 'Thánh Khí',
    nameEn: 'Sacred Vessel',
    group: 'trung-canh',
    groupLabelVi: 'Trung Cảnh · B1 → 6.5',
    groupLabelEn: 'Middle Realm · B1 → 6.5',
    minLv: 281,
    maxLv: 340,
    bandLabel: '6.0 → 6.5',
    visualTier: 3
  },
  {
    index: 10,
    id: 'nhap-niet',
    nameVi: 'Nhập Niết',
    nameEn: 'Entering Nirvana',
    group: 'trung-canh',
    groupLabelVi: 'Trung Cảnh · B1 → 6.5',
    groupLabelEn: 'Middle Realm · B1 → 6.5',
    minLv: 341,
    maxLv: 400,
    bandLabel: '6.5',
    visualTier: 4
  },

  // 3. Đại Cảnh — Chân Tiên (Lv. 401–600 · Stage 3 · 6.5 → 7.5 — Main Goal)
  {
    index: 11,
    id: 'thi-giai-tien',
    nameVi: 'Thi Giải Tiên',
    nameEn: 'Vestige Liberation Immortal',
    group: 'dai-canh',
    groupLabelVi: 'Đại Cảnh — Chân Tiên · 6.5 → 7.5',
    groupLabelEn: 'True Immortal · 6.5 → 7.5',
    minLv: 401,
    maxLv: 450,
    bandLabel: '6.5 → 7.0',
    visualTier: 4
  },
  {
    index: 12,
    id: 'thuong-tien',
    nameVi: 'Thượng Tiên',
    nameEn: 'True Immortal',
    group: 'dai-canh',
    groupLabelVi: 'Đại Cảnh — Chân Tiên · 6.5 → 7.5',
    groupLabelEn: 'True Immortal · 6.5 → 7.5',
    minLv: 451,
    maxLv: 500,
    bandLabel: '7.0',
    visualTier: 4
  },
  {
    index: 13,
    id: 'dai-la-tien',
    nameVi: 'Đại La Tiên',
    nameEn: 'Great Net Immortal',
    group: 'dai-canh',
    groupLabelVi: 'Đại Cảnh — Chân Tiên · 6.5 → 7.5',
    groupLabelEn: 'True Immortal · 6.5 → 7.5',
    minLv: 501,
    maxLv: 550,
    bandLabel: '7.0 → 7.5',
    visualTier: 5
  },
  {
    index: 14,
    id: 'tien-quan',
    nameVi: 'Tiên Quân / Thiên Vương',
    nameEn: 'Immortal Lord / Heavenly King',
    group: 'dai-canh',
    groupLabelVi: 'Đại Cảnh — Chân Tiên · 6.5 → 7.5',
    groupLabelEn: 'True Immortal · 6.5 → 7.5',
    minLv: 551,
    maxLv: 600,
    bandLabel: '7.5',
    visualTier: 5
  },

  // 4. Đỉnh Tiên Đạo & Siêu Việt (Lv. 601–999 · Expansion 7.5 → 9.0)
  {
    index: 15,
    id: 'toi-thuong-than',
    nameVi: 'Tối Thượng Thần',
    nameEn: 'Supreme Deity',
    group: 'sieu-viet',
    groupLabelVi: 'Đỉnh Tiên Đạo · 7.5 → 9.0',
    groupLabelEn: 'Transcendent Peak · 7.5 → 9.0',
    minLv: 601,
    maxLv: 750,
    bandLabel: '7.5 → 8.0',
    visualTier: 5,
    isExpansion: true
  },
  {
    index: 16,
    id: 'thien-ton',
    nameVi: 'Thiên Tôn',
    nameEn: 'Heavenly Venerable',
    group: 'sieu-viet',
    groupLabelVi: 'Đỉnh Tiên Đạo · 7.5 → 9.0',
    groupLabelEn: 'Transcendent Peak · 7.5 → 9.0',
    minLv: 751,
    maxLv: 900,
    bandLabel: '8.0 → 8.5',
    visualTier: 6,
    isExpansion: true
  },
  {
    index: 17,
    id: 'chan-de',
    nameVi: 'Chân Đế',
    nameEn: 'True Emperor',
    group: 'sieu-viet',
    groupLabelVi: 'Đỉnh Tiên Đạo · 7.5 → 9.0',
    groupLabelEn: 'Transcendent Peak · 7.5 → 9.0',
    minLv: 901,
    maxLv: 999,
    bandLabel: '8.5 → 9.0',
    visualTier: 6,
    isExpansion: true
  }
];

export interface ResolvedCultivationRealm extends CultivationRealmDef {
  subStageVi: string;
  subStageEn: string;
  fullTitleVi: string;
  fullTitleEn: string;
  rangeLabel: string;
  ascensionTier?: number; // >= 2 when level > 999 (Chân Đế • Cảnh 2+)
}

/**
 * Resolves exact RTOC Immortal Realm + sub-stage for any Active Level (1..999 and beyond!):
 * - Luyện Khí (Lv. 1–20): 1–14 Tinh
 * - Realms 2–17: Sơ Kỳ / Trung Kỳ / Hậu Kỳ / Đại Viên Mãn
 * - Post-999: Chân Đế • Cảnh N (★)
 */
export function getCultivationRealm(activeLevel: number): ResolvedCultivationRealm {
  if (activeLevel > 999) {
    const ascensionTier = Math.floor((activeLevel - 1000) / 200) + 2;
    const top = RTOC_IMMORTAL_REALMS[RTOC_IMMORTAL_REALMS.length - 1];
    return {
      ...top,
      subStageVi: `Cảnh ${ascensionTier}`,
      subStageEn: `Realm ${ascensionTier}`,
      fullTitleVi: `Chân Đế • Cảnh ${ascensionTier}`,
      fullTitleEn: `True Emperor • Realm ${ascensionTier}`,
      rangeLabel: `Lv. ${Math.floor(activeLevel)}+`,
      bandLabel: '9.0+',
      ascensionTier
    };
  }

  const clamped = Math.min(999, Math.max(1, activeLevel));
  const def =
    RTOC_IMMORTAL_REALMS.find((r) => clamped >= r.minLv && clamped <= r.maxLv) ??
    RTOC_IMMORTAL_REALMS[0];

  const span = Math.max(1, def.maxLv - def.minLv + 1);
  const ratio = Math.min(0.9999, Math.max(0, (clamped - def.minLv) / span));

  let subStageVi: string;
  let subStageEn: string;

  if (def.id === 'luyen-khi') {
    const star = Math.min(14, Math.max(1, Math.floor(ratio * 14) + 1));
    subStageVi = `${star} Tinh`;
    subStageEn = `Star ${star}`;
  } else if (ratio < 0.25) {
    subStageVi = 'Sơ Kỳ';
    subStageEn = 'Early';
  } else if (ratio < 0.55) {
    subStageVi = 'Trung Kỳ';
    subStageEn = 'Mid';
  } else if (ratio < 0.85) {
    subStageVi = 'Hậu Kỳ';
    subStageEn = 'Late';
  } else {
    subStageVi = 'Đại Viên Mãn';
    subStageEn = 'Peak Perfection';
  }

  return {
    ...def,
    subStageVi,
    subStageEn,
    fullTitleVi: `${def.nameVi} · ${subStageVi}`,
    fullTitleEn: `${def.nameEn} · ${subStageEn}`,
    rangeLabel: `Lv. ${def.minLv}–${def.maxLv}`
  };
}

/* ============================================================================
   4 CULTIVATION MAP REALMS (Đầu Giới -> Minh Hàn Giới -> Tinh Giới & Diêm Hải -> Chân Tu Di Sơn & Thiên Vực)
   ============================================================================ */
export const CULTIVATION_CHAPTER_META: Record<
  StageId,
  { nameVi: string; nameEn: string; shortVi: string; shortEn: string; levelRange: string; summaryVi: string; summaryEn: string }
> = {
  1: {
    nameVi: 'Đầu Giới (Tiểu Cảnh)',
    nameEn: 'Head Realm (Minor)',
    shortVi: 'Đầu Giới · A2 → B1',
    shortEn: 'Head Realm · A2 → B1',
    levelRange: 'Lv. 1–100',
    summaryVi: 'Luyện Khí → Thiên Tượng: Trúc nền từ vựng FSRS, 4 nhóm Ngữ pháp lõi, IPA & Strict Dictation. Đại Boss chốt giới: Nguyên Lực.',
    summaryEn: 'Qi Refining → Heavenly Being: Core FSRS vocab, 4 Grammar pillars, IPA & Strict Dictation. Gate Boss: Yuan Li.'
  },
  2: {
    nameVi: 'Minh Hàn Giới (Trung Cảnh)',
    nameEn: 'Bright Cold Realm (Middle)',
    shortVi: 'Minh Hàn Giới · B1 → 6.5',
    shortEn: 'Bright Cold · B1 → 6.5',
    levelRange: 'Lv. 101–400',
    summaryVi: 'Tứ Trục → Nhập Niết: Phá Trận Khôi Lỗi Quái Quân (Lv.250), vượt Từ Huyết & Phi Thăng Chân Tiên Kiếp (Lv.400).',
    summaryEn: 'Four-Axis → Entering Nirvana: Defeat Puppet Array (Lv.250) and pass Blood & Ascension Tribulation (Lv.400).'
  },
  3: {
    nameVi: 'Tinh Giới & Diêm Hải (Chân Tiên)',
    nameEn: 'Astral Realm & Salt Sea (True Immortal)',
    shortVi: 'Tinh Giới · 6.5 → 7.5',
    shortEn: 'Astral Realm · 6.5 → 7.5',
    levelRange: 'Lv. 401–600',
    summaryVi: 'Thi Giải Tiên → Tiên Quân: Writing Task 1/2, Safe→Stretch, Full Timed Exam & đối mặt Quang Minh Bát Tiên (Lv.600).',
    summaryEn: 'True Immortal → Immortal Lord: Writing Task 1/2, Safe→Stretch, Full Exams & face Eight Radiant Immortals (Lv.600).'
  }
};

/* ============================================================================
   RTOC BOSS SYSTEM (Weekly Tribulation + 7 Storyline Gate Bosses)
   ============================================================================ */
export interface RtocGateBoss {
  id: string;
  milestoneVi: string;
  levelNumber: number;
  bandLabel: string;
  nameVi: string;
  subtitleVi: string;
  chapter: StageId | 4;
  questNodeId?: string;
  isExpansion?: boolean;
}

export const RTOC_GATE_BOSSES: RtocGateBoss[] = [
  {
    id: 'boss-nguyen-luc',
    milestoneVi: 'Chốt Chương 1 · Đầu Giới',
    levelNumber: 100,
    bandLabel: 'B1',
    nameVi: 'Nguyên Lực',
    subtitleVi: 'Kiểm tra nền tảng B1 & vượt cửa Đầu Giới',
    chapter: 1,
    questNodeId: 'q-ch1-boss-final'
  },
  {
    id: 'boss-quai-quan',
    milestoneVi: 'Giữa Chương 2 · Minh Hàn Giới',
    levelNumber: 250,
    bandLabel: '6.0',
    nameVi: 'Quái Quân (Trận Khôi Lỗi)',
    subtitleVi: 'Phá trận Reading Speed WPM & Listening 1 lượt',
    chapter: 2,
    questNodeId: 'q-ch2-04'
  },
  {
    id: 'boss-tu-huyet',
    milestoneVi: 'Chốt Chương 2 · Minh Hàn Giới',
    levelNumber: 400,
    bandLabel: '6.5',
    nameVi: 'Từ Huyết & Phi Thăng Chân Tiên Kiếp',
    subtitleVi: 'Hoàn thành 5 phiếu chữa đề Stage 2 & vượt mốc 6.5',
    chapter: 2,
    questNodeId: 'q-ch2-boss-final'
  },
  {
    id: 'boss-quang-minh',
    milestoneVi: 'Chốt Chương 3 · Tinh Giới & Diêm Hải',
    levelNumber: 600,
    bandLabel: '7.5',
    nameVi: 'Quang Minh Bát Tiên',
    subtitleVi: 'Chạm đỉnh IELTS 7.5 toàn diện 4 kỹ năng',
    chapter: 3,
    questNodeId: 'q-ch3-boss-final'
  },
  {
    id: 'boss-huyen-vu',
    milestoneVi: 'Mở rộng 1 · Chân Tu Di Sơn',
    levelNumber: 750,
    bandLabel: '8.0',
    nameVi: 'Huyền Vũ — Hư Không Thiên Tôn',
    subtitleVi: 'Bắc Phương Thiên Tôn · Cổng mở rộng 8.0',
    chapter: 4,
    isExpansion: true
  },
  {
    id: 'boss-dai-son',
    milestoneVi: 'Mở rộng 2 · Thiên Vực',
    levelNumber: 900,
    bandLabel: '8.5',
    nameVi: 'Đại Sơn Tối Thượng Thần',
    subtitleVi: 'Quách Nham / La Thiên · Cổng mở rộng 8.5',
    chapter: 4,
    isExpansion: true
  },
  {
    id: 'boss-vi-lai-vuong',
    milestoneVi: 'Tối Thượng · Đỉnh Tiên Đạo',
    levelNumber: 999,
    bandLabel: '9.0',
    nameVi: 'Vị Lai Vương',
    subtitleVi: 'Thử thách tối thượng IELTS 9.0',
    chapter: 4,
    isExpansion: true
  }
];

/** Maps standard QuestNode boss labels to authentic RTOC storyline Boss names in Cultivation skin */
export function getCultivationQuestTitle(def: QuestNodeDefinition, uiLang: 'vi' | 'en'): { title: string; subtitle: string; badgeText?: string } {
  if (def.id === 'q-ch1-boss-1') {
    return {
      title: uiLang === 'en' ? 'Tribulation 1 · Thunder & Heart-Demon Trial' : 'Lôi Kiếp 1 · Tâm Ma Kiếp (Thì & Mạo từ)',
      subtitle: uiLang === 'en' ? 'Timed mini-test + deep error review to solidify Qi Refining' : 'Mini-test bấm giờ + chữa sâu củng cố căn cơ Luyện Khí',
      badgeText: uiLang === 'en' ? 'TRIBULATION' : 'LÔI KIẾP'
    };
  }
  if (def.id === 'q-ch1-boss-2') {
    return {
      title: uiLang === 'en' ? 'Tribulation 2 · Divine Sense Listening Trial (1.15x)' : 'Tâm Ma Kiếp 2 · Tinh Lọc Thần Thức (1.15x)',
      subtitle: uiLang === 'en' ? 'Strict Dictation 1.15x ≥85% + complete 4-step review' : 'Chép chính tả chặt 1.15x đạt ≥85% + hoàn tất đủ 4 bước',
      badgeText: uiLang === 'en' ? 'TRIBULATION' : 'TÂM MA'
    };
  }
  if (def.id === 'q-ch1-boss-final') {
    return {
      title: uiLang === 'en' ? 'GATE BOSS · Yuan Li (Head Realm Finale)' : 'ĐẠI BOSS CHƯƠNG 1 · Nguyên Lực',
      subtitle: uiLang === 'en' ? 'Pass B1 Diagnostic (≥4.5 / Study4 ≥50%) to enter Bright Cold Realm!' : 'Vượt Diagnostic B1 (≥4.5 / Study4 ≥50%) bước vào Minh Hàn Giới!',
      badgeText: 'ĐẠI BOSS'
    };
  }
  if (def.id === 'q-ch2-04') {
    return {
      title: uiLang === 'en' ? 'MID-BOSS · Puppet Lord Array (1-Play Exam)' : 'GIỮA CHƯƠNG 2 · Quái Quân (Trận Khôi Lỗi)',
      subtitle: uiLang === 'en' ? 'Break the 1-play no-rewind Listening array at 1.25x' : 'Phá trận nghe 1 lượt không tua lại tốc độ 1.25x như thi thật',
      badgeText: 'QUÁI QUÂN'
    };
  }
  if (def.id === 'q-ch2-boss-final') {
    return {
      title: uiLang === 'en' ? 'GATE BOSS · Ci Xue & True Immortal Ascension' : 'ĐẠI BOSS CHƯƠNG 2 · Từ Huyết & Phi Thăng Chân Tiên Kiếp',
      subtitle: uiLang === 'en' ? 'Complete 5 Stage 2 reviews + Diagnostic ≥6.0–6.5 to ascend to Astral Realm' : 'Hoàn thành 5 phiếu chữa đề Stage 2 + Diagnostic ≥6.0–6.5 phi thăng Tinh Giới',
      badgeText: 'PHI THĂNG'
    };
  }
  if (def.id === 'q-ch3-boss-final') {
    return {
      title: uiLang === 'en' ? 'SUMMIT BOSS · Eight Radiant Immortals (7.5)' : 'ĐẠI BOSS CHƯƠNG 3 · Quang Minh Bát Tiên',
      subtitle: uiLang === 'en' ? 'Reach IELTS 7.0–7.5 across 4 skills — open path to True Sumeru Peak' : 'Đạt 7.0–7.5 toàn diện 4 kỹ năng — mở tầm nhìn Chân Tu Di Sơn',
      badgeText: 'BÁT TIÊN'
    };
  }
  return {
    title: uiLang === 'en' ? def.titleEn : def.titleVi,
    subtitle: uiLang === 'en' ? def.subtitleEn : def.subtitleVi
  };
}

/* ============================================================================
   12 TREASURES OF TÀNG BẢO CÁC (Shared Weekly Unlock Data with Garden & Armory)
   ============================================================================ */
export interface RtocTreasureItem {
  id: string;
  nameVi: string;
  nameEn: string;
}

export const RTOC_TREASURES: RtocTreasureItem[] = [
  { id: 'rt-01', nameVi: 'Kiếm Ti', nameEn: 'Sword Thread' },
  { id: 'rt-02', nameVi: 'Cương Cầu', nameEn: 'Gang Sphere' },
  { id: 'rt-03', nameVi: 'Vô Hình Kiếm', nameEn: 'Formless Sword' },
  { id: 'rt-04', nameVi: 'Vô Sắc Lưu Ly Kiếm', nameEn: 'Colorless Glass Sword' },
  { id: 'rt-05', nameVi: 'Vạn Tượng Nhân Duyên Đồ', nameEn: 'Canvas of Myriad Connections' },
  { id: 'rt-06', nameVi: 'Khôi Lỗi Mạch Quái Quân', nameEn: 'Puppet Lord Core Vein' },
  { id: 'rt-07', nameVi: 'Độ Minh Chu', nameEn: 'Illumination Pearl' },
  { id: 'rt-08', nameVi: 'Tam Thái Cực', nameEn: 'Three Great Ultimates' },
  { id: 'rt-09', nameVi: 'Chư Thiên Kiếm', nameEn: 'Myriad Heavens Sword' },
  { id: 'rt-10', nameVi: 'Mặt Nạ Quang Minh Bát Tiên', nameEn: 'Eight Immortals Mask' },
  { id: 'rt-11', nameVi: 'Hoa Ưu Đàm Ba La', nameEn: 'Udumbara Flower' },
  { id: 'rt-12', nameVi: 'Tọa Vị Thiên Vực', nameEn: 'Throne of Heavenly Domain' }
];
