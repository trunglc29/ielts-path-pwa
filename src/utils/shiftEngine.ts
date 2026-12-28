import type { DayType, ShiftCode, ShiftDayRecord, UiLang } from '../types/models';

export interface ShiftMeta {
  code: ShiftCode;
  label: string;
  labelEn: string;
  shortLabel: string;
  shortLabelEn: string;
  hours: string;
  hoursEn: string;
  recommendedWindow: string;
  recommendedWindowEn: string;
  isNight: boolean;
}

export const SHIFT_META: Record<ShiftCode, ShiftMeta> = {
  K1: {
    code: 'K1',
    label: 'Ca sáng K1',
    labelEn: 'Morning Shift K1',
    shortLabel: 'K1',
    shortLabelEn: 'K1',
    hours: '07:30–15:30',
    hoursEn: '07:30–15:30',
    recommendedWindow: '16:30–21:00',
    recommendedWindowEn: '16:30–21:00',
    isNight: false
  },
  K2: {
    code: 'K2',
    label: 'Ca chiều K2',
    labelEn: 'Afternoon Shift K2',
    shortLabel: 'K2',
    shortLabelEn: 'K2',
    hours: '15:30–23:30',
    hoursEn: '15:30–23:30',
    recommendedWindow: '08:30–14:00',
    recommendedWindowEn: '08:30–14:00',
    isNight: false
  },
  K3: {
    code: 'K3',
    label: 'Ca đêm K3',
    labelEn: 'Night Shift K3',
    shortLabel: 'K3',
    shortLabelEn: 'K3',
    hours: '23:30–07:30',
    hoursEn: '23:30–07:30',
    recommendedWindow: 'Trước ca hoặc nghỉ giữa ca (15–20p)',
    recommendedWindowEn: 'Before shift or mid-shift break (15–20m)',
    isNight: true
  },
  OFF: {
    code: 'OFF',
    label: 'Ngày nghỉ',
    labelEn: 'Day Off',
    shortLabel: 'Nghỉ',
    shortLabelEn: 'Off',
    hours: 'Linh hoạt cả ngày',
    hoursEn: 'Flexible all day',
    recommendedWindow: '09:00–11:00 hoặc 19:30–21:00',
    recommendedWindowEn: '09:00–11:00 or 19:30–21:00',
    isNight: false
  }
};

export interface StudyStepPlan {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  minutes: number;
  route: string;
  accent: 'sage' | 'blush' | 'coral';
  actionLabel: string;
  linkContext?: 'dictation' | 'reading' | 'speaking' | 'grammar' | 'vocab';
}

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return getLocalDateString(dt);
}

export function getYesterdayDateString(date = new Date()): string {
  return addDays(getLocalDateString(date), -1);
}

export function formatVietnameseDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekdays = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  return `${weekdays[dt.getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

export function isOvernightWindow(now = new Date()): boolean {
  const hour = now.getHours();
  const minute = now.getMinutes();
  return hour < 7 || (hour === 7 && minute <= 30);
}

export function resolveShiftContext(params: {
  now?: Date;
  todayShift: ShiftCode;
  yesterdayShift?: ShiftCode;
  tomorrowShift: ShiftCode;
  dayType: DayType;
  deepMode: boolean;
  lang?: UiLang;
}) {
  const now = params.now ?? new Date();
  const lang: UiLang = params.lang ?? 'vi';
  const en = lang === 'en';
  const calendarToday = getLocalDateString(now);
  const overnight = isOvernightWindow(now);
  const inOvernightK3Carryover = overnight && params.yesterdayShift === 'K3';

  const effectiveShift: ShiftCode = inOvernightK3Carryover ? 'K3' : params.todayShift;
  const isPostK3K2 = !inOvernightK3Carryover && params.yesterdayShift === 'K3' && params.todayShift === 'K2';

  let recommendedWindow = en
    ? SHIFT_META[effectiveShift].recommendedWindowEn
    : SHIFT_META[effectiveShift].recommendedWindow;
  let recoveryNote: string | null = null;

  if (inOvernightK3Carryover) {
    recoveryNote = en
      ? 'You are inside the 00:00–07:30 window of yesterday’s K3 night shift. Low-energy 15–20m maintenance mode stays active so heavy lessons do not trigger early.'
      : 'Đang trong khung 00:00–07:30 của ca đêm K3 hôm qua. App giữ chế độ bảo dưỡng 15–20p để không nhảy sai lịch học nặng.';
  } else if (isPostK3K2) {
    recommendedWindow = en ? '11:00–14:00 (after morning recovery sleep)' : '11:00–14:00 (sau khi ngủ bù sáng)';
    recoveryNote = en
      ? 'Yesterday was night shift K3 — prioritize morning recovery sleep and shift your 40m session to 11:00–14:00 before K2.'
      : 'Hôm qua bạn đi ca đêm K3 — ưu tiên ngủ bù buổi sáng, dời khung học 40p xuống 11:00–14:00 trước khi vào K2.';
  } else if (effectiveShift === 'K3') {
    recoveryNote = en
      ? 'Night Shift K3 mode: new vocabulary is locked to 0 and heavy Grammar/Reading/Writing tasks are hidden. Finishing 2 light steps still protects your Streak.'
      : 'Chế độ Ca đêm K3: tự động khóa từ mới về 0 và ẩn bài Ngữ pháp/Đọc/Viết nặng. Hoàn thành 2 bước nhẹ vẫn giữ trọn Streak.';
  }

  const tomorrowBanner = getTomorrowPrepBanner(params.tomorrowShift, effectiveShift, lang);

  const steps = buildDailySteps({
    shift: effectiveShift,
    dayType: params.dayType,
    deepMode: effectiveShift === 'OFF' && params.deepMode,
    lang
  });

  const totalMinutes = steps.reduce((sum, s) => sum + s.minutes, 0);

  return {
    calendarToday,
    effectiveShift,
    inOvernightK3Carryover,
    isPostK3K2,
    recommendedWindow,
    recoveryNote,
    tomorrowBanner,
    steps,
    totalMinutes
  };
}

export function getTomorrowPrepBanner(
  tomorrow: ShiftCode,
  today: ShiftCode,
  lang: UiLang = 'vi'
): {
  text: string;
  tone: 'sage' | 'blush' | 'coral';
} {
  const en = lang === 'en';
  if (tomorrow === 'K1') {
    return {
      text: en
        ? 'Tomorrow is Morning Shift K1 (07:30): finish studying before 21:00 and sleep by 22:30 to stay sharp.'
        : 'Ngày mai đi ca sáng K1 (07:30): tranh thủ học sớm trước 21:00 và ngủ trước 22:30 để giữ tỉnh táo.',
      tone: 'blush'
    };
  }
  if (tomorrow === 'K3') {
    return {
      text: en
        ? 'Tomorrow is Night Shift K3 (23:30): keep today’s session concise and save energy for an afternoon nap.'
        : 'Ngày mai trực ca đêm K3 (23:30): học gọn trong hôm nay, giữ sức và nghỉ trưa trước ca đêm.',
      tone: 'coral'
    };
  }
  if (tomorrow === 'K2') {
    return {
      text:
        today === 'K3'
          ? en
            ? 'Tomorrow shifts to K2: sleep in tomorrow morning first, then study 40m around 11:00–14:00.'
            : 'Ngày mai sang K2: sáng mai cứ ngủ bù trước, dời khung học 40p xuống 11:00–14:00.'
          : en
            ? 'Tomorrow is Afternoon Shift K2 (15:30): you have a calm 08:30–14:00 morning window to study.'
            : 'Ngày mai đi K2 (15:30): bạn có trọn buổi sáng 08:30–14:00 để học thoải mái.',
      tone: 'sage'
    };
  }
  return {
    text: en
      ? 'Tomorrow is your Day Off: you can toggle Deep Study 60m or review your weekly Error Log.'
      : 'Ngày mai là Ngày nghỉ: có thể bật chế độ Học sâu 60p hoặc tổng ôn lỗi sai trong tuần.',
    tone: 'sage'
  };
}

export function buildDailySteps(opts: {
  shift: ShiftCode;
  dayType: DayType;
  deepMode: boolean;
  lang?: UiLang;
}): StudyStepPlan[] {
  const en = opts.lang === 'en';

  if (opts.shift === 'K3') {
    return [
      {
        id: 'k3-srs-due',
        order: 1,
        title: en ? 'Due SRS Review Only (0 new words)' : 'Ôn thẻ SRS đến hạn (0 từ mới)',
        subtitle: en
          ? 'Review due flashcards only to keep memory fresh — zero new words on night shift.'
          : 'Chỉ ôn lại thẻ đã học để giữ trí nhớ, không nạp thêm từ mới trong ca đêm.',
        minutes: 8,
        route: '/vocab',
        accent: 'coral',
        actionLabel: en ? 'Review due' : 'Ôn thẻ đến hạn',
        linkContext: 'vocab'
      },
      {
        id: 'k3-light-listen',
        order: 2,
        title: en ? 'Light Relaxed Listening' : 'Nghe nhẹ thả lỏng',
        subtitle: en
          ? 'Listen to 1 short clip at 0.75x–1.0x without stressful transcription.'
          : 'Nghe 1 đoạn ngắn ở tốc độ 0.75x–1.0x, không cần chép căng thẳng.',
        minutes: 10,
        route: '/practice?tab=dictation',
        accent: 'sage',
        actionLabel: en ? 'Open audio' : 'Mở bài nghe nhẹ',
        linkContext: 'dictation'
      }
    ];
  }

  const deepBonus = opts.deepMode;

  if (opts.dayType === 'A') {
    return [
      {
        id: 'a-warmup',
        order: 1,
        title: en ? '2-Min Error Log Warmup' : 'Ôn nhanh Sổ lỗi sai',
        subtitle: en
          ? 'Flash through past mistakes and useful chunks to prime your accuracy.'
          : 'Lướt nhanh thẻ lỗi sai & cụm từ hay nhầm để khởi động não.',
        minutes: 2,
        route: '/errors?warmup=1',
        accent: 'blush',
        actionLabel: en ? 'Start Warmup' : 'Chạy Flash Warmup'
      },
      {
        id: 'a-srs',
        order: 2,
        title: en ? 'SRS Vocabulary (4000 Essential Words)' : 'Từ vựng SRS (4000 Essential Words)',
        subtitle: en
          ? 'Review due cards + learn 15–20 new words with flip cards and spelling check.'
          : 'Ôn thẻ đến hạn + học 15–20 từ mới Book 1 bằng lật thẻ & gõ chính tả.',
        minutes: deepBonus ? 18 : 13,
        route: '/vocab',
        accent: 'sage',
        actionLabel: en ? 'Open SRS' : 'Vào học SRS',
        linkContext: 'vocab'
      },
      {
        id: 'a-dictation',
        order: 3,
        title: en ? 'Dictation Practice' : 'Nghe chép chính tả (Dictation)',
        subtitle: en
          ? 'Transcribe sentence-by-sentence in-app or launch DOL / DailyDictation.'
          : 'Chép từng câu trên app hoặc mở nhanh DOL / DailyDictation.',
        minutes: deepBonus ? 20 : 15,
        route: '/practice?tab=dictation',
        accent: 'sage',
        actionLabel: en ? 'Practice' : 'Luyện Dictation',
        linkContext: 'dictation'
      },
      {
        id: 'a-grammar',
        order: 4,
        title: en ? 'Core Grammar + 2 Personal Sentences' : 'Ngữ pháp trọng tâm + viết 2 câu cá nhân',
        subtitle: en
          ? '1 English Grammar in Use unit (50% odd mode) + write 2 personal sentences.'
          : '1 mục English Grammar in Use (chọn 50% câu lẻ) + tự viết 2 câu về bản thân.',
        minutes: deepBonus ? 20 : 10,
        route: '/grammar',
        accent: 'coral',
        actionLabel: en ? 'Open Grammar' : 'Mở Grammar Studio',
        linkContext: 'grammar'
      }
    ];
  }

  // Day B
  return [
    {
      id: 'b-warmup',
      order: 1,
      title: en ? '2-Min Error Log Warmup' : 'Ôn nhanh Sổ lỗi sai',
      subtitle: en
        ? 'Refresh recurring mistakes before reading and speaking.'
        : 'Nhắc lại các lỗi hay gặp để tránh lặp lại khi đọc & nói.',
      minutes: 2,
      route: '/errors?warmup=1',
      accent: 'blush',
      actionLabel: en ? 'Start Warmup' : 'Chạy Flash Warmup'
    },
    {
      id: 'b-srs',
      order: 2,
      title: en ? 'SRS Vocabulary (4000 Essential Words)' : 'Từ vựng SRS (4000 Essential Words)',
      subtitle: en
        ? 'Review due cards + learn 15–20 new words with SM-2 spaced repetition.'
        : 'Ôn thẻ đến hạn + nạp 15–20 từ mới theo thuật toán SM-2.',
      minutes: deepBonus ? 18 : 13,
      route: '/vocab',
      accent: 'sage',
      actionLabel: en ? 'Open SRS' : 'Vào học SRS',
      linkContext: 'vocab'
    },
    {
      id: 'b-reading',
      order: 3,
      title: en ? 'Short Reading (A2+ → B1)' : 'Đọc tin ngắn A2+ → B1',
      subtitle: en
        ? 'Read short passages in-app (tap any word to capture context) or open DOL News.'
        : 'Đọc hiểu bài ngắn trên app (chạm từ để lưu SRS) hoặc mục Tin tức trên DOL.',
      minutes: deepBonus ? 20 : 15,
      route: '/practice?tab=reading',
      accent: 'blush',
      actionLabel: en ? 'Read now' : 'Đọc bài hôm nay',
      linkContext: 'reading'
    },
    {
      id: 'b-speaking',
      order: 4,
      title: en ? 'Shadowing / Speak 3–4 Short Sentences' : 'Shadowing / tự nói 3–4 câu ngắn',
      subtitle: en
        ? 'Listen to model speech, record your voice, and play back to refine rhythm.'
        : 'Nghe mẫu, ghi âm trực tiếp và nghe lại để chỉnh phát âm & nhịp ngắt.',
      minutes: deepBonus ? 20 : 10,
      route: '/practice?tab=speaking',
      accent: 'blush',
      actionLabel: en ? 'Open Speaking' : 'Mở phòng Shadowing',
      linkContext: 'speaking'
    }
  ];
}

export function calculateStreak(records: ShiftDayRecord[], todayStr = getLocalDateString()): number {
  const completedDates = new Set(
    records.filter((r) => r.completedSession || r.completedStepIds.length > 0).map((r) => r.date)
  );
  if (completedDates.size === 0) return 0;

  let cursor = completedDates.has(todayStr) ? todayStr : addDays(todayStr, -1);
  if (!completedDates.has(cursor)) return 0;

  let streak = 0;
  while (completedDates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
