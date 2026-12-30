import type { DayType, IntensityMode, ShiftCode, ShiftDayRecord, UiLang } from '../types/models';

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
    recommendedWindow: 'Trước ca hoặc nghỉ giữa ca (25–30p)',
    recommendedWindowEn: 'Before shift or break (25–30m)',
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
    recommendedWindow: '08:30–11:00 & 19:30–21:00',
    recommendedWindowEn: '08:30–11:00 & 19:30–21:00',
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
  intensityMode?: IntensityMode;
  k3FeelingGood?: boolean;
  lang?: UiLang;
}) {
  const now = params.now ?? new Date();
  const lang: UiLang = params.lang ?? 'vi';
  const intensity: IntensityMode = params.intensityMode ?? 'fast-track';
  const en = lang === 'en';
  const calendarToday = getLocalDateString(now);
  const overnight = isOvernightWindow(now);
  const inOvernightK3Carryover = overnight && params.yesterdayShift === 'K3';

  const effectiveShift: ShiftCode = inOvernightK3Carryover ? 'K3' : params.todayShift;
  const isPostK3K2 = !inOvernightK3Carryover && params.yesterdayShift === 'K3' && params.todayShift === 'K2';

  let recommendedWindow = en
    ? SHIFT_META[effectiveShift].recommendedWindowEn
    : SHIFT_META[effectiveShift].recommendedWindow;

  if (effectiveShift === 'K3' && intensity === 'standard') {
    recommendedWindow = en ? 'Before shift or break (15–20m)' : 'Trước ca hoặc nghỉ giữa ca (15–20p)';
  }

  let recoveryNote: string | null = null;
  if (inOvernightK3Carryover) {
    recoveryNote = en
      ? 'You are inside the 00:00–07:30 window of yesterday’s K3 night shift. Light K3 mode stays active so heavy lessons do not trigger early.'
      : 'Đang trong khung 00:00–07:30 của ca đêm K3 hôm qua. App giữ chế độ K3 nhẹ nhàng để không nhảy sai lịch học nặng.';
  } else if (isPostK3K2) {
    recommendedWindow = en ? '11:00–14:00 (after morning recovery sleep)' : '11:00–14:00 (sau khi ngủ bù sáng)';
    recoveryNote = en
      ? 'Yesterday was night shift K3 — prioritize morning recovery sleep and start studying around 11:00–14:00 before K2.'
      : 'Hôm qua bạn đi ca đêm K3 — ưu tiên ngủ bù buổi sáng, dời khung học xuống 11:00–14:00 trước khi vào K2.';
  } else if (effectiveShift === 'K3') {
    recoveryNote = params.k3FeelingGood && intensity === 'fast-track'
      ? en
        ? 'Night Shift K3 ("Feeling good" ON): up to 5 new FSRS words unlocked, prioritizing due reviews + 5m error drill + 12m real audio.'
        : 'Ca đêm K3 (đang bật "Hôm nay khỏe"): mở tối đa 5 từ mới, vẫn ưu tiên dọn sạch review FSRS + 5p lỗi cũ + nghe audio thật.'
      : en
        ? 'Night Shift K3: new words locked to 0 by default. Clear FSRS reviews + light listening to keep your Streak effortless.'
        : 'Ca đêm K3: mặc định khóa từ mới về 0. Dọn sạch thẻ review FSRS + nghe nhẹ vẫn giữ trọn Streak.';
  }

  const tomorrowBanner = getTomorrowPrepBanner(params.tomorrowShift, effectiveShift, lang);

  const steps = buildDailySteps({
    shift: effectiveShift,
    dayType: params.dayType,
    deepMode: effectiveShift === 'OFF' && params.deepMode,
    intensityMode: intensity,
    k3FeelingGood: Boolean(params.k3FeelingGood),
    lang
  });

  const totalMinutes = steps.reduce((sum, s) => sum + s.minutes, 0);

  return {
    calendarToday,
    effectiveShift,
    intensityMode: intensity,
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
        ? 'Tomorrow is Night Shift K3 (23:30): keep today’s session focused and save energy for an afternoon nap.'
        : 'Ngày mai trực ca đêm K3 (23:30): hoàn thành gọn hôm nay, giữ sức và nghỉ trưa trước ca đêm.',
      tone: 'coral'
    };
  }
  if (tomorrow === 'K2') {
    return {
      text:
        today === 'K3'
          ? en
            ? 'Tomorrow shifts to K2: sleep in tomorrow morning first, then study around 11:00–14:00.'
            : 'Ngày mai sang K2: sáng mai cứ ngủ bù trước, dời khung học xuống 11:00–14:00.'
          : en
            ? 'Tomorrow is Afternoon Shift K2 (15:30): you have a calm 08:30–14:00 morning window.'
            : 'Ngày mai đi K2 (15:30): bạn có trọn buổi sáng 08:30–14:00 để học sâu thoải mái.',
      tone: 'sage'
    };
  }
  return {
    text: en
      ? 'Tomorrow is your Day Off: great day for a timed Mini-Test + Deep Review & weekly garden harvest.'
      : 'Ngày mai là Ngày nghỉ: lý tưởng cho chặng Mini-Test bấm giờ + Chữa đề sâu & thu hoạch vườn tuần.',
    tone: 'sage'
  };
}

export function buildDailySteps(opts: {
  shift: ShiftCode;
  dayType: DayType;
  deepMode: boolean;
  intensityMode?: IntensityMode;
  k3FeelingGood?: boolean;
  lang?: UiLang;
}): StudyStepPlan[] {
  const en = opts.lang === 'en';
  const mode: IntensityMode = opts.intensityMode ?? 'fast-track';

  /* ---------- INTENSIVE FAST-TRACK MODE (DEFAULT) ---------- */
  if (mode === 'fast-track') {
    if (opts.shift === 'K3') {
      return [
        {
          id: 'ft-k3-errors',
          order: 1,
          title: en ? '5m Active Error Typing' : 'Gõ sửa lỗi cũ (5p)',
          subtitle: en
            ? 'Type corrections for 4–5 recurring errors to lock in accuracy.'
            : 'Gõ lại câu sửa đúng của 4–5 lỗi hay gặp nhất.',
          minutes: 5,
          route: '/errors?warmup=1',
          accent: 'blush',
          actionLabel: en ? 'Type drill' : 'Gõ sửa lỗi'
        },
        {
          id: 'ft-k3-srs',
          order: 2,
          title: opts.k3FeelingGood
            ? en ? 'FSRS Reviews + Max 5 New Words' : 'Dọn sạch review FSRS (+tối đa 5 từ mới)'
            : en ? 'Clear FSRS Due Reviews (0 new words)' : 'Dọn sạch review FSRS (0 từ mới)',
          subtitle: en
            ? 'Keep desired retention 92% sharp without overloading your night shift.'
            : 'Giữ chuẩn nhớ 92% của FSRS mà không làm nặng đầu trong ca đêm.',
          minutes: 10,
          route: '/vocab',
          accent: 'coral',
          actionLabel: en ? 'Clear FSRS' : 'Ôn FSRS',
          linkContext: 'vocab'
        },
        {
          id: 'ft-k3-audio',
          order: 3,
          title: en ? 'Real Native Audio Listening' : 'Nghe audio người thật (12p)',
          subtitle: en
            ? 'Relaxed listening to native podcast / DOL / BBC audio (counts toward Immersion).'
            : 'Nghe thả lỏng Podcast / DOL / YouTube giọng thật (tính vào giờ Immersion).',
          minutes: 12,
          route: '/practice?tab=immersion',
          accent: 'sage',
          actionLabel: en ? 'Open audio' : 'Nghe thật',
          linkContext: 'dictation'
        }
      ];
    }

    const baseFastTrack: StudyStepPlan[] = [
      {
        id: 'ft-warmup',
        order: 1,
        title: en ? 'Hardcore Error Correction Typing' : 'Gõ sửa lỗi cũ (Hardcore Recall)',
        subtitle: en
          ? 'Actively type the corrected form of past mistakes & leeches (no passive peeking).'
          : 'Tự gõ lại câu sửa đúng từ Sổ lỗi sai & thẻ Leech — không chỉ lật xem thụ động.',
        minutes: 5,
        route: '/errors?warmup=1',
        accent: 'blush',
        actionLabel: en ? 'Start 5m' : 'Gõ sửa lỗi'
      },
      {
        id: 'ft-srs',
        order: 2,
        title: en ? 'FSRS Vocabulary (25–30 new words)' : 'SRS Từ vựng ts-fsrs (25–30 từ mới)',
        subtitle: en
          ? 'Clear due FSRS reviews + learn 25–30 new words with Hardcore Cloze typing.'
          : 'Dọn thẻ FSRS đến hạn (retention 92%) + nạp 25–30 từ mới với gõ đục lỗ chủ động.',
        minutes: 20,
        route: '/vocab',
        accent: 'sage',
        actionLabel: en ? 'Open FSRS' : 'Vào FSRS',
        linkContext: 'vocab'
      },
      {
        id: 'ft-dictation-ipa',
        order: 3,
        title: en ? 'Strict Dictation + IPA & Shadowing' : 'Dictation chặt + IPA / Shadowing',
        subtitle: en
          ? 'Strict check (-s/-ed/articles/punctuation) at 1.0x–1.25x + 1 Vietnamese IPA trap drill.'
          : 'Chép chính tả chấm chặt (-s/-ed/mạo từ/dấu câu) + luyện 1 nhóm lỗi phát âm IPA.',
        minutes: 20,
        route: '/practice?tab=dictation',
        accent: 'sage',
        actionLabel: en ? 'Dictation' : 'Luyện nghe',
        linkContext: 'dictation'
      },
      {
        id: 'ft-grammar-output',
        order: 4,
        title:
          opts.dayType === 'A'
            ? en ? '100% Grammar + Re-drill + Timed Writing' : 'Grammar 100% (Re-drill) + Viết bấm giờ'
            : en ? '100% Grammar + Re-drill + Pressure Speaking' : 'Grammar 100% (Re-drill) + Nói áp lực',
        subtitle:
          opts.dayType === 'A'
            ? en
              ? 'Finish 100% exercises, re-drill every mistake to 100%, then write a 50–80w / timed paragraph.'
              : 'Làm 100% bài tập, sửa vòng Re-drill đạt 100%, viết đoạn 50–80 chữ hoặc bấm giờ thi.'
            : en
              ? 'Finish 100% exercises + re-drill, then record a No-Script timed Speaking answer.'
              : 'Hoàn tất 100% bài tập + Re-drill, sau đó luyện nói không nhìn kịch bản có bấm giờ.',
        minutes: 30,
        route: opts.dayType === 'A' ? '/grammar' : '/practice?tab=speaking',
        accent: 'coral',
        actionLabel: opts.dayType === 'A' ? (en ? 'Grammar' : 'Vào Grammar') : (en ? 'Speak now' : 'Nói áp lực'),
        linkContext: 'grammar'
      },
      {
        id: 'ft-immersion-ideas',
        order: 5,
        title: en ? 'Native Input & IELTS Idea Bank' : 'Native Input & Sổ Ý Tưởng (Idea Bank)',
        subtitle: en
          ? 'Log real-human audio/reading minutes (≥20m/day) and capture 1 Idea Card + 3 collocations.'
          : 'Ghi nhận phút nghe/đọc tiếng Anh thật và lưu 1 thẻ Ý tưởng + 3 collocations tự nhiên.',
        minutes: 10,
        route: '/practice?tab=ideas',
        accent: 'blush',
        actionLabel: en ? 'Idea Bank' : 'Mở Idea Bank',
        linkContext: 'reading'
      }
    ];

    if (opts.shift === 'OFF') {
      baseFastTrack.push({
        id: 'ft-off-minitest',
        order: 6,
        title: en ? 'Timed Mini-Test + Deep Review + Weekly Garden' : 'Mini-Test bấm giờ + Chữa sâu + Tổng kết tuần',
        subtitle: en
          ? 'Run a timed Reading/Listening/Writing exam simulation and complete 1 full Deep Review sheet.'
          : 'Luyện đề bấm giờ (Speed Reading / Exam Mode) + điền trọn Phiếu chữa đề sâu.',
        minutes: 30,
        route: '/progress',
        accent: 'sage',
        actionLabel: en ? 'Mini-Test' : 'Vào Mini-Test'
      });
    }

    return baseFastTrack;
  }

  /* ---------- STANDARD MODE (40m / K3 15-20m fallback for tired days) ---------- */
  if (opts.shift === 'K3') {
    return [
      {
        id: 'k3-srs-due',
        order: 1,
        title: en ? 'Due FSRS Review Only (0 new words)' : 'Ôn thẻ FSRS đến hạn (0 từ mới)',
        subtitle: en
          ? 'Review due flashcards only — zero new words on night shift.'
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
          ? 'Flash through past mistakes and useful chunks to prime accuracy.'
          : 'Lướt nhanh thẻ lỗi sai & cụm từ hay nhầm để khởi động não.',
        minutes: 2,
        route: '/errors?warmup=1',
        accent: 'blush',
        actionLabel: en ? 'Start Warmup' : 'Khởi động 2p'
      },
      {
        id: 'a-srs',
        order: 2,
        title: en ? 'SRS Vocabulary (15–20 new words)' : 'Từ vựng SRS (15–20 từ mới)',
        subtitle: en
          ? 'Review due cards + learn 15–20 new words with FSRS.'
          : 'Ôn thẻ đến hạn + học 15–20 từ mới Book 1 với FSRS.',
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
        title: en ? 'Core Grammar + Output' : 'Ngữ pháp trọng tâm + Viết đoạn ngắn',
        subtitle: en
          ? '1 English Grammar in Use unit + personal output.'
          : '1 mục English Grammar in Use + tự viết áp dụng cấu trúc.',
        minutes: deepBonus ? 20 : 10,
        route: '/grammar',
        accent: 'coral',
        actionLabel: en ? 'Open Grammar' : 'Mở Grammar',
        linkContext: 'grammar'
      }
    ];
  }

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
      actionLabel: en ? 'Start Warmup' : 'Khởi động 2p'
    },
    {
      id: 'b-srs',
      order: 2,
      title: en ? 'SRS Vocabulary (15–20 new words)' : 'Từ vựng SRS (15–20 từ mới)',
      subtitle: en
        ? 'Review due cards + learn 15–20 new words with FSRS.'
        : 'Ôn thẻ đến hạn + nạp 15–20 từ mới theo thuật toán FSRS.',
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
        : 'Đọc hiểu bài ngắn trên app (chạm từ lưu ngữ cảnh) hoặc Tin tức DOL.',
      minutes: deepBonus ? 20 : 15,
      route: '/practice?tab=reading',
      accent: 'blush',
      actionLabel: en ? 'Read now' : 'Đọc bài',
      linkContext: 'reading'
    },
    {
      id: 'b-speaking',
      order: 4,
      title: en ? 'Shadowing & Speaking' : 'Shadowing & Luyện nói',
      subtitle: en
        ? 'Listen to model speech, record your voice, and play back.'
        : 'Nghe mẫu, ghi âm trực tiếp và nghe lại để chỉnh nhịp ngắt.',
      minutes: deepBonus ? 20 : 10,
      route: '/practice?tab=speaking',
      accent: 'blush',
      actionLabel: en ? 'Open Speaking' : 'Luyện nói',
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

/** Total cumulative real study + immersion hours toward the 500–800h mastery roadmap */
export function calculateCumulativeHours(records: ShiftDayRecord[]): {
  totalMinutes: number;
  totalHours: number;
  immersionMinutes: number;
  targetMinHours: number;
  targetMaxHours: number;
  progressPct: number;
} {
  const totalMinutes = records.reduce((sum, r) => sum + (r.studyMinutes || 0) + (r.immersionMinutes || 0), 0);
  const immersionMinutes = records.reduce((sum, r) => sum + (r.immersionMinutes || 0), 0);
  const totalHours = Number((totalMinutes / 60).toFixed(1));
  const targetMinHours = 500;
  const targetMaxHours = 800;
  const progressPct = Math.min(100, Math.round((totalHours / targetMinHours) * 100));
  return { totalMinutes, totalHours, immersionMinutes, targetMinHours, targetMaxHours, progressPct };
}
