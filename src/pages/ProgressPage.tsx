import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  Flame,
  Lock,
  Plus,
  Sparkles,
  Trash2,
  Unlock
} from 'lucide-react';
import { db } from '../db/database';
import { useApp } from '../context/AppContext';
import {
  B1_CAPABILITY_CHECKLIST,
  BAND_DESCRIPTORS_FULL,
  BAND_DESCRIPTORS_STAGE2,
  STAGE2_METHOD_VIDEOS
} from '../data/seedLevelGate';
import { QuickLinksStrip } from '../components/QuickLinksStrip';
import { LockedGateModal, type LockedTarget } from '../components/LockedGateModal';
import { LevelTrendChart, RadarStatsChart } from '../components/CozyArt';
import { BOTANICAL_SPECIES, BotanicalPlantArt, PassportStampArt } from '../components/BotanicalIllustrations';
import { SquareSealStampArt, WARRIOR_ARMORY_ITEMS, WarriorArmoryArt } from '../components/WarriorIllustrations';
import {
  CultivationTreasureArt,
  DaoSealStampArt
} from '../components/CultivationIllustrations';
import { CompanionAvatarArt } from '../components/CompanionPanel';
import {
  getCultivationRealm,
  RTOC_IMMORTAL_REALMS,
  RTOC_TREASURES
} from '../data/rtocCultivationData';
import { COMPANIONS } from '../data/companionsData';
import { getWarriorAvatarTier, WARRIOR_9_TIERS } from '../utils/botanicalThemes';
import { getScholarAvatarTier, SCHOLAR_9_TIERS } from '../utils/rpgEngine';
import {
  commitQuestionBreakdownsToDb,
  QuestionTypeBreakdownPicker,
  QuestionTypeDiagnosticsCard
} from '../components/QuestionTypeDiagnostics';
import { QUEST_NODES } from '../data/seedQuestMap';
import { buildLevelTrendSeries } from '../utils/rpgEngine';
import type {
  AcademicPhrase,
  ErrorLogItem,
  ErrorTag,
  GrammarUnit,
  MistakeReason,
  MockScore,
  QuestionTypeEntry,
  ReviewCycleLog,
  ShiftDayRecord,
  VocabCard
} from '../types/models';
import { addDays, getLocalDateString, SHIFT_META } from '../utils/shiftEngine';

const ALL_ERROR_TAGS: ErrorTag[] = [
  'a/an/the',
  'Tense/Verb',
  'Spelling',
  'Word Choice',
  'Preposition',
  'Sentence Structure'
];

const MISTAKE_REASON_LABELS: Array<{ id: MistakeReason; labelVi: string; labelEn: string }> = [
  { id: 'vocab', labelVi: 'Thiếu từ vựng', labelEn: 'Missing vocabulary' },
  { id: 'paraphrase', labelVi: 'Sập bẫy paraphrase', labelEn: 'Paraphrase trap' },
  { id: 'final-sound', labelVi: 'Nghe sót âm cuối (-s/-ed)', labelEn: 'Missed final sounds (-s/-ed)' },
  { id: 'misread', labelVi: 'Đọc nhầm / nghe sót', labelEn: 'Misread / misheard' },
  { id: 'time', labelVi: 'Hết giờ / áp lực tốc độ', labelEn: 'Time pressure' }
];

type StageTabKey = 'stage1' | 'stage2' | 'stage3' | 'stretch8';

function calcIeltsOverall(l: number, r: number, w: number, s: number): number {
  const avg = (l + r + w + s) / 4;
  return Math.round(avg * 2) / 2;
}

export const ProgressPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    settings,
    uiLang,
    t,
    streak,
    cumulativeHours,
    todayStr,
    gateState,
    levelGate,
    rpgState,
    levelHistory,
    questNodes,
    memoryShield,
    rpgStats,
    skinMode,
    isWarrior,
    isCultivation,
    activeAllyId,
    unlockedAllyIds,
    companionProgress,
    setActiveAlly,
    setRecoveryOpen,
    updateGateState,
    saveReviewCycle,
    showToast
  } = useApp();

  const [trendRange, setTrendRange] = useState<7 | 30>(7);

  const vocabCards = useLiveQuery(
    () => db.vocabCards.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as VocabCard[]
  );
  const grammarUnits = useLiveQuery(
    () => db.grammarUnits.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as GrammarUnit[]
  );
  const errorLogs = useLiveQuery(
    () => db.errorLogs.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as ErrorLogItem[]
  );
  const shiftDays = useLiveQuery(() => db.shiftDays.toArray(), [], [] as ShiftDayRecord[]);
  const mockScores = useLiveQuery(() => db.mockScores.orderBy('date').reverse().toArray(), [], [] as MockScore[]);
  const reviewLogs = useLiveQuery(
    () => db.reviewCycleLogs.orderBy('createdAt').reverse().toArray(),
    [],
    [] as ReviewCycleLog[]
  );
  const academicPhrases = useLiveQuery(
    () => db.academicPhrases.where('trackId').equals(settings.activeTrack).toArray(),
    [settings.activeTrack],
    [] as AcademicPhrase[]
  );

  const [activeStageTab, setActiveStageTab] = useState<StageTabKey>('stage1');
  const [lockedModalTarget, setLockedModalTarget] = useState<LockedTarget | null>(null);

  // Stage 2: Phiếu chữa đề state
  const [s2TestTitle, setS2TestTitle] = useState('');
  const [s2ScoreNote, setS2ScoreNote] = useState('');
  const [s2Reasons, setS2Reasons] = useState<MistakeReason[]>([]);
  const [s2KeyLesson, setS2KeyLesson] = useState('');
  const [s2Breakdowns, setS2Breakdowns] = useState<QuestionTypeEntry[]>([]);

  // Stage 3: Full Test (1 Test = 1 Deep Review) state
  const [s3TestTitle, setS3TestTitle] = useState('');
  const [s3ScoreSummary, setS3ScoreSummary] = useState('');
  const [s3ReviewNote, setS3ReviewNote] = useState('');
  const [s3Breakdowns, setS3Breakdowns] = useState<QuestionTypeEntry[]>([]);

  // Stage 3: Quick add C1-C2 phrase
  const [newPhrase, setNewPhrase] = useState('');
  const [newPhraseMeaning, setNewPhraseMeaning] = useState('');

  // Diagnostic Log / Mock Score form
  const [label, setLabel] = useState('');
  const [listening, setListening] = useState('4.5');
  const [reading, setReading] = useState('5.0');
  const [writing, setWriting] = useState('4.5');
  const [speaking, setSpeaking] = useState('4.5');
  const [study4Percent, setStudy4Percent] = useState('');
  const [note, setNote] = useState('');

  const stage1Metrics = useMemo(() => {
    const activeVocab = vocabCards.filter((c) => !c.suspended && c.book === 1);
    const learnedVocab = activeVocab.filter((c) => !c.isNew).length;
    const practicedGrammar = grammarUnits.filter((u) => u.stage === 1 && u.bestScore !== undefined).length;
    const totalStage1Grammar = grammarUnits.filter((u) => u.stage === 1).length;
    return {
      vocabLearned: learnedVocab,
      vocabTotal: activeVocab.length,
      grammarDone: practicedGrammar,
      grammarTotal: totalStage1Grammar
    };
  }, [vocabCards, grammarUnits]);

  const errorTagStats = useMemo(() => {
    const counts = ALL_ERROR_TAGS.map((tag) => ({
      tag,
      count: errorLogs.filter((e) => e.tag === tag).length
    })).sort((a, b) => b.count - a.count);
    const max = Math.max(1, counts[0]?.count ?? 1);
    return { counts, max };
  }, [errorLogs]);

  const last7Days = useMemo(() => {
    const byDate = new Map(shiftDays.map((d) => [d.date, d]));
    return Array.from({ length: 7 }, (_, i) => {
      const dateStr = addDays(todayStr, -(6 - i));
      const rec = byDate.get(dateStr);
      return {
        dateStr,
        shortDate: dateStr.slice(5).replace('-', '/'),
        shift: rec?.shift ?? null,
        completed: Boolean(rec?.completedSession || (rec && rec.completedStepIds.length > 0)),
        minutes: (rec?.studyMinutes ?? 0) + (rec?.immersionMinutes ?? 0)
      };
    });
  }, [shiftDays, todayStr]);

  const levelTrendSeries = useMemo(
    () => buildLevelTrendSeries(levelHistory, rpgState, memoryShield.hp, trendRange, todayStr),
    [levelHistory, rpgState, memoryShield.hp, trendRange, todayStr]
  );

  // Weekly Growth Garden (last 6 calendar weeks — ≥4 active days blooms a full tree!)
  const weeklyGarden = useMemo(() => {
    const byDate = new Map(shiftDays.map((d) => [d.date, d]));
    const weeks: Array<{ label: string; activeDays: number; totalMinutes: number; pct: number; isCurrent: boolean }> = [];
    for (let w = 5; w >= 0; w--) {
      let activeDays = 0;
      let totalMinutes = 0;
      const startOffset = -(w * 7 + 6);
      const startDate = addDays(todayStr, startOffset);
      const endDate = addDays(todayStr, -w * 7);
      for (let d = 0; d < 7; d++) {
        const dt = addDays(startDate, d);
        const rec = byDate.get(dt);
        if (rec && (rec.completedSession || rec.completedStepIds.length > 0 || rec.reviewedVocabToday > 0 || (rec.immersionMinutes ?? 0) >= 10)) {
          activeDays += 1;
          totalMinutes += (rec.studyMinutes ?? 0) + (rec.immersionMinutes ?? 0);
        }
      }
      const pct = activeDays >= 4 ? 100 : activeDays >= 2 ? 60 : activeDays >= 1 ? 25 : 0;
      weeks.push({
        label: w === 0 ? t('Tuần này', 'This week') : `${startDate.slice(5).replace('-', '/')}–${endDate.slice(5).replace('-', '/')}`,
        activeDays,
        totalMinutes,
        pct,
        isCurrent: w === 0
      });
    }
    return weeks;
  }, [shiftDays, todayStr, t]);

  // Count total completed active weeks across all history to unlock the 12 unique Botanical Species
  const unlockedSpeciesCount = useMemo(() => {
    const activeDates = shiftDays
      .filter((r) => r.completedSession || r.completedStepIds.length > 0 || r.reviewedVocabToday > 0 || (r.immersionMinutes ?? 0) >= 10)
      .map((r) => r.date);
    if (activeDates.length === 0) return 0;
    const weekBuckets = new Map<string, number>();
    for (const dt of activeDates) {
      const d = new Date(`${dt}T12:00:00`);
      const weekNum = Math.floor(d.getTime() / (7 * 86400 * 1000));
      const key = String(weekNum);
      weekBuckets.set(key, (weekBuckets.get(key) ?? 0) + 1);
    }
    const fullWeeks = Array.from(weekBuckets.values()).filter((cnt) => cnt >= 4).length;
    // Unlock starter species #1 once learner starts, then +1 unique plant species per completed week (max 12)
    return Math.min(BOTANICAL_SPECIES.length, Math.max(1, fullWeeks + 1));
  }, [shiftDays]);

  const passportStamps = useMemo(() => {
    const bossIds = new Set(QUEST_NODES.filter((n) => n.isBoss).map((n) => n.id));
    const bossesCleared = questNodes.filter((n) => bossIds.has(n.id) && n.status === 'cleared').length;
    return [
      {
        id: 'streak-7',
        shape: 'circle' as const,
        tone: 'sage' as const,
        title: t('7 Ngày', '7 Days'),
        subtitle: 'STREAK',
        dateLabel: streak >= 7 ? todayStr.slice(5) : `${streak}/7d`,
        unlocked: streak >= 7
      },
      {
        id: 'streak-14',
        shape: 'square' as const,
        tone: 'butter' as const,
        title: t('14 Ngày', '14 Days'),
        subtitle: 'STREAK',
        dateLabel: streak >= 14 ? todayStr.slice(5) : `${streak}/14d`,
        unlocked: streak >= 14
      },
      {
        id: 'streak-30',
        shape: 'postage' as const,
        tone: 'blush' as const,
        title: t('30 Ngày', '30 Days'),
        subtitle: 'STREAK',
        dateLabel: streak >= 30 ? todayStr.slice(5) : `${streak}/30d`,
        unlocked: streak >= 30
      },
      {
        id: 'streak-60',
        shape: 'hexagon' as const,
        tone: 'coral' as const,
        title: t('60 Ngày', '60 Days'),
        subtitle: 'STREAK',
        dateLabel: streak >= 60 ? todayStr.slice(5) : `${streak}/60d`,
        unlocked: streak >= 60
      },
      {
        id: 'boss-1',
        shape: 'postage' as const,
        tone: 'coral' as const,
        title: 'BOSS #1',
        subtitle: t('Hạ Ải', 'Slain'),
        dateLabel: bossesCleared >= 1 ? 'CLEARED' : '0/1',
        unlocked: bossesCleared >= 1
      },
      {
        id: 'boss-3',
        shape: 'hexagon' as const,
        tone: 'blush' as const,
        title: '3 BOSS',
        subtitle: t('Thử Thách', 'Hunter'),
        dateLabel: bossesCleared >= 3 ? 'MASTER' : `${bossesCleared}/3`,
        unlocked: bossesCleared >= 3
      },
      {
        id: 'stage-2',
        shape: 'square' as const,
        tone: 'sage' as const,
        title: 'STAGE 2',
        subtitle: 'B1 → 6.0',
        dateLabel: levelGate.stage2Unlocked ? 'OPEN' : `${levelGate.stage2ProgressPct}%`,
        unlocked: levelGate.stage2Unlocked
      },
      {
        id: 'stage-3',
        shape: 'circle' as const,
        tone: 'butter' as const,
        title: 'STAGE 3',
        subtitle: '6.0 → 7.5',
        dateLabel: levelGate.stage3Unlocked ? 'SUMMIT' : `${levelGate.stage3ProgressPct}%`,
        unlocked: levelGate.stage3Unlocked
      }
    ];
  }, [questNodes, streak, todayStr, levelGate.stage2Unlocked, levelGate.stage2ProgressPct, levelGate.stage3Unlocked, levelGate.stage3ProgressPct, t]);

  const stage2Collocations = useMemo(
    () => academicPhrases.filter((p) => p.requiredStage === 2),
    [academicPhrases]
  );
  const stage3Phrases = useMemo(
    () => academicPhrases.filter((p) => p.requiredStage === 3),
    [academicPhrases]
  );

  const stage2TestLogs = useMemo(
    () => reviewLogs.filter((r) => r.sourceType === 'stage2-test'),
    [reviewLogs]
  );
  const stage3FullTests = useMemo(
    () => reviewLogs.filter((r) => r.sourceType === 'stage3-full-test'),
    [reviewLogs]
  );

  const handleSelectStageTab = (tab: StageTabKey) => {
    if (tab === 'stage2' && !levelGate.stage2Unlocked) {
      setLockedModalTarget('stage2');
      return;
    }
    if (tab === 'stage3' && !levelGate.stage3Unlocked) {
      setLockedModalTarget('stage3');
      return;
    }
    if (tab === 'stretch8' && !levelGate.stretch8Unlocked) {
      setLockedModalTarget('stretch8');
      return;
    }
    setActiveStageTab(tab);
  };

  const toggleB1Checklist = async (id: string) => {
    const cur = gateState.b1ChecklistIds ?? [];
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    await updateGateState({ b1ChecklistIds: next });
  };

  const toggleMethodVideo = async (id: string) => {
    const cur = gateState.methodVideoIds ?? [];
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    await updateGateState({ methodVideoIds: next });
  };

  const handleSaveStage2ReviewSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!s2TestTitle.trim() || s2Reasons.length === 0) {
      showToast(
        t(
          'Hãy nhập tên bài/đề và chọn ít nhất 1 lý do sai (bước Chữa).',
          'Enter the test title and pick at least 1 mistake reason (Review step).'
        ),
        'coral'
      );
      return;
    }
    const now = new Date().toISOString();
    await saveReviewCycle({
      id: `s2-test-${Date.now()}`,
      trackId: settings.activeTrack,
      stage: 2,
      sourceType: 'stage2-test',
      sourceId: s2TestTitle.trim(),
      title: s2TestTitle.trim(),
      stepsDone: { do: true, review: true, learn: true, repeat: true },
      mistakeReasons: s2Reasons,
      questionBreakdowns: s2Breakdowns.length > 0 ? s2Breakdowns : undefined,
      scoreSummary: s2ScoreNote.trim() || undefined,
      notesVi: s2KeyLesson.trim() || undefined,
      completed: true,
      createdAt: now,
      updatedAt: now
    });

    if (s2Breakdowns.length > 0) {
      await commitQuestionBreakdownsToDb(s2Breakdowns);
    }

    if (s2KeyLesson.trim()) {
      await db.errorLogs.put({
        id: `s2-err-${Date.now()}`,
        trackId: settings.activeTrack,
        tab: 'mistake',
        wrongText: `[Study4/Stage 2] ${s2TestTitle.trim()} (${s2Reasons.join(', ')})`,
        rightText: s2KeyLesson.trim(),
        tag: s2Reasons.includes('vocab') || s2Reasons.includes('paraphrase') ? 'Word Choice' : 'Sentence Structure',
        noteVi: t(
          `Rút ra từ phiếu chữa đề Stage 2 (${s2ScoreNote || 'đã chữa xong'})`,
          `From Stage 2 review sheet (${s2ScoreNote || 'reviewed'})`
        ),
        createdAt: now,
        reviewCount: 0
      });
    }

    setS2TestTitle('');
    setS2ScoreNote('');
    setS2Reasons([]);
    setS2KeyLesson('');
    setS2Breakdowns([]);
    showToast(
      t(
        'Đã lưu Phiếu chữa đề & cập nhật bảng Bắt bệnh dạng câu hỏi!',
        'Saved Review Sheet & updated Question-Type Diagnostics!'
      ),
      'sage'
    );
  };

  const handleStartStage3FullTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (levelGate.pendingDeepReviewTest) {
      showToast(
        t(
          'Quy tắc 1 Test = 1 Deep Review: hãy chữa xong đề hiện tại trước khi mở đề mới.',
          '1 Test = 1 Deep Review rule: finish reviewing the current test before starting a new one.'
        ),
        'coral'
      );
      return;
    }
    if (!s3TestTitle.trim()) return;
    const now = new Date().toISOString();
    await saveReviewCycle({
      id: `s3-full-${Date.now()}`,
      trackId: settings.activeTrack,
      stage: 3,
      sourceType: 'stage3-full-test',
      sourceId: s3TestTitle.trim(),
      title: s3TestTitle.trim(),
      stepsDone: { do: true, review: false, learn: false, repeat: false },
      scoreSummary: s3ScoreSummary.trim() || undefined,
      completed: false,
      createdAt: now,
      updatedAt: now
    });
    setS3TestTitle('');
    setS3ScoreSummary('');
    showToast(
      t(
        'Đã ghi nhận đề mới. Hãy hoàn thành bước Chữa & rút lỗi sai để mở đề tiếp theo!',
        'Logged new test. Complete Deep Review & extract mistakes to unlock the next test!'
      ),
      'blush'
    );
  };

  const handleCompleteStage3DeepReview = async (testLog: ReviewCycleLog) => {
    if (!s3ReviewNote.trim()) {
      showToast(
        t(
          'Hãy ghi ít nhất 1 lỗi/bài học rút ra từ đề này vào Sổ lỗi sai trước khi đóng đề.',
          'Log at least 1 key takeaway/mistake into Error Log before closing this test.'
        ),
        'coral'
      );
      return;
    }
    const now = new Date().toISOString();
    await db.errorLogs.put({
      id: `s3-deep-${Date.now()}`,
      trackId: settings.activeTrack,
      tab: 'mistake',
      wrongText: `[Deep Review] ${testLog.title}`,
      rightText: s3ReviewNote.trim(),
      tag: 'Word Choice',
      noteVi: t(
        `Rút lỗi từ 1 Test = 1 Deep Review (${testLog.scoreSummary || 'Stage 3'})`,
        `From 1 Test = 1 Deep Review (${testLog.scoreSummary || 'Stage 3'})`
      ),
      createdAt: now,
      reviewCount: 0
    });
    if (s3Breakdowns.length > 0) {
      await commitQuestionBreakdownsToDb(s3Breakdowns);
    }
    await saveReviewCycle({
      ...testLog,
      stepsDone: { do: true, review: true, learn: true, repeat: true },
      questionBreakdowns: s3Breakdowns.length > 0 ? s3Breakdowns : testLog.questionBreakdowns,
      notesVi: s3ReviewNote.trim(),
      completed: true,
      updatedAt: now
    });
    setS3ReviewNote('');
    setS3Breakdowns([]);
    showToast(
      t(
        'Đã hoàn tất Deep Review, cập nhật Bắt bệnh dạng bài & mở khóa đề mới!',
        'Completed Deep Review, updated Diagnostics & unlocked the next test!'
      ),
      'sage'
    );
  };

  const handleIncrementPhraseUsage = async (p: AcademicPhrase) => {
    await db.academicPhrases.update(p.id, { usageCount: (p.usageCount || 0) + 1 });
    showToast(
      t(
        `Đã ghi nhận áp dụng thành công "${p.phrase}" (${p.usageCount + 1} lần)`,
        `Logged successful usage of "${p.phrase}" (${p.usageCount + 1}x)`
      ),
      'sage'
    );
  };

  const handleAddStage3Phrase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhrase.trim() || !newPhraseMeaning.trim()) return;
    await db.academicPhrases.put({
      id: `acad-custom-${Date.now()}`,
      trackId: settings.activeTrack,
      requiredStage: 3,
      category: 'academic-c1c2',
      phrase: newPhrase.trim(),
      meaningVi: newPhraseMeaning.trim(),
      example: t(`Áp dụng tự nhiên trong bài viết/nói: "${newPhrase.trim()}".`, `Natural usage: "${newPhrase.trim()}".`),
      naturalNoteVi: t(
        'Dùng tự nhiên, tránh nhồi nhét idiom gượng ép.',
        'Use naturally in context — avoid forcing awkward idioms.'
      ),
      usageCount: 0,
      createdAt: new Date().toISOString()
    });
    setNewPhrase('');
    setNewPhraseMeaning('');
    showToast(
      t('Đã thêm cụm vào C1–C2 Natural Phrasing Lab', 'Added phrase to C1–C2 Natural Phrasing Lab'),
      'sage'
    );
  };

  const handleAddScore = async (e: React.FormEvent) => {
    e.preventDefault();
    const l = Number(listening) || 0;
    const r = Number(reading) || 0;
    const w = Number(writing) || 0;
    const s = Number(speaking) || 0;
    const overall = calcIeltsOverall(l, r, w, s);
    const s4Pct = study4Percent.trim() ? Math.min(100, Math.max(0, Number(study4Percent))) : undefined;

    await db.mockScores.put({
      id: `mock-${Date.now()}`,
      date: getLocalDateString(),
      label: label.trim() || `${t('Tự test', 'Self-test')} ${getLocalDateString()}`,
      listening: l,
      reading: r,
      writing: w,
      speaking: s,
      overall,
      study4Percent: s4Pct,
      note: note.trim()
    });

    setLabel('');
    setStudy4Percent('');
    setNote('');
    showToast(
      t(
        `Đã ghi Diagnostic Log — Overall ${overall.toFixed(1)}${s4Pct !== undefined ? ` (Study4/YouPass ${s4Pct}%)` : ''}`,
        `Logged Diagnostic Score — Overall ${overall.toFixed(1)}${s4Pct !== undefined ? ` (Study4/YouPass ${s4Pct}%)` : ''}`
      ),
      'sage'
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            {t(
              'Cơ chế khóa theo cấp độ (Level-Gated): chỉ mở nấc tiếp theo khi sẵn sàng',
              'Level-Gated Roadmap: unlock advanced tools only when you reach the milestone'
            )}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">
            {t('Lộ trình & Tiến độ', 'Roadmap & Progress')}
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-butter-soft border border-butter-border text-xs font-display font-bold text-butter-deep dark:text-butter">
          <Flame className="w-4 h-4" strokeWidth={2.2} />
          {t(`Chuỗi ${streak} ngày`, `Current streak: ${streak} days`)}
        </span>
      </div>

      {/* LEVEL GATE STAGE SWITCHER (Visual Active / Locked + % bar) */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            {
              key: 'stage1' as const,
              title: 'Stage 1',
              sub: 'A2 → B1',
              unlocked: true,
              pct: 100
            },
            {
              key: 'stage2' as const,
              title: 'Stage 2',
              sub: 'B1 → 6.0',
              unlocked: levelGate.stage2Unlocked,
              pct: levelGate.stage2ProgressPct
            },
            {
              key: 'stage3' as const,
              title: 'Stage 3',
              sub: '6.0 → 7.5+',
              unlocked: levelGate.stage3Unlocked,
              pct: levelGate.stage3ProgressPct
            },
            {
              key: 'stretch8' as const,
              title: '8.0+ Stretch',
              sub: t('Mở khi ≥7.0', 'Unlocks ≥7.0'),
              unlocked: levelGate.stretch8Unlocked,
              pct: levelGate.stretch8ProgressPct
            }
          ]
        ).map((st) => {
          const active = activeStageTab === st.key && st.unlocked;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => handleSelectStageTab(st.key)}
              className={`rounded-2xl p-3 text-left border transition-colors space-y-1.5 ${
                active
                  ? 'bg-sage-soft border-sage text-ink'
                  : st.unlocked
                    ? 'bg-surface border-line text-ink hover:border-sage-border'
                    : 'bg-subtle/75 border-line text-muted hover:border-blush-border'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`text-xs font-bold ${active ? 'text-sage' : st.unlocked ? 'text-ink' : 'text-muted'}`}>
                  {st.title}
                </span>
                {st.unlocked ? (
                  <Unlock className="w-3.5 h-3.5 text-sage shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-coral shrink-0" />
                )}
              </div>
              <div className="text-[11px] text-muted truncate">{st.sub}</div>
              {!st.unlocked ? (
                <div className="space-y-1">
                  <div className="h-2.5 rounded-full bg-surface overflow-hidden border border-line">
                    <div className="progress-fill-blush" style={{ width: `${Math.max(8, st.pct)}%` }} />
                  </div>
                  <div className="text-[10px] font-display font-bold text-blush">
                    {t('Đang khóa', 'Locked')} · {st.pct}%
                  </div>
                </div>
              ) : (
                <div className="text-[10px] font-display font-bold text-sage">{t('Đang mở', 'Active')}</div>
              )}
            </button>
          );
        })}
      </section>

      {/* ---------------- STAGE 1 VIEW (Focused A2 -> B1 only, hides 6.0-8.0 rubrics) ---------------- */}
      {activeStageTab === 'stage1' && (
        <section className="card p-5 border-sage space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sage text-white">
              Stage 1 · A2 → B1 (~Band 4.5–5.0)
            </span>
            <span className="text-xs text-muted">
              {t('Chỉ tập trung 1 nấc band tiếp theo (ẩn rubric 6.0–8.0)', 'Focused on 1 band step ahead (6.0–8.0 rubrics hidden)')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-subtle p-3.5 border border-line space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-display font-bold text-ink">4000 Words (Book 1)</span>
                <span className="font-display font-extrabold text-sage">
                  {stage1Metrics.vocabLearned}/{stage1Metrics.vocabTotal}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill-sage"
                  style={{ width: `${levelGate.stage2Requirements.vocabBook1Pct}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-subtle p-3.5 border border-line space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-display font-bold text-ink">{t('Grammar lõi (4 nhóm)', 'Core Grammar (4 groups)')}</span>
                <span className="font-display font-extrabold text-sage">
                  {levelGate.stage2Requirements.grammarGroupsDone}/{levelGate.stage2Requirements.grammarGroupsTotal}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill-sage"
                  style={{
                    width: `${Math.round(
                      (levelGate.stage2Requirements.grammarGroupsDone / levelGate.stage2Requirements.grammarGroupsTotal) *
                        100
                    )}%`
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-subtle p-3.5 border border-line space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-display font-bold text-ink">{t('Chuỗi ngày học', 'Study days')}</span>
                <span className="font-display font-extrabold text-butter-deep dark:text-butter">
                  {levelGate.stage2Requirements.studyDaysCount}/21
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill-butter"
                  style={{ width: `${Math.min(100, Math.round((levelGate.stage2Requirements.studyDaysCount / 21) * 100))}%` }}
                />
              </div>
            </div>
          </div>

          {/* B1 Capability Checklist (1 band step ahead only) */}
          <div className="space-y-2 pt-2 border-t border-line">
            <h2 className="text-xs font-bold text-ink">{t('Checklist năng lực mốc B1 (mục tiêu trước mắt)', 'B1 Capability Checklist (next milestone)')}</h2>
            <div className="space-y-1.5">
              {B1_CAPABILITY_CHECKLIST.map((item) => {
                const checked = (gateState.b1ChecklistIds ?? []).includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleB1Checklist(item.id)}
                    className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition-colors ${
                      checked ? 'bg-sage-soft/55 border-sage-border text-ink' : 'bg-subtle/60 border-line text-ink/85 hover:border-sage-border'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                    )}
                    <span className={checked ? 'line-through text-muted' : ''}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {!levelGate.stage2Unlocked && (
            <div className="rounded-xl bg-blush-soft/50 border border-blush-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-ink/85">
                {t('Tiến độ tự mở', 'Auto-unlock progress for')} <strong>Stage 2 (B1 → 6.0)</strong>:{' '}
                <strong className="text-blush">{levelGate.stage2ProgressPct}%</strong>
              </span>
              <button
                type="button"
                onClick={() => setLockedModalTarget('stage2')}
                className="font-semibold text-blush hover:underline"
              >
                {t('Xem điều kiện mở khóa', 'View unlock criteria')}
              </button>
            </div>
          )}
        </section>
      )}

      {/* ---------------- STAGE 2 VIEW (B1 -> 6.0, GATED) ---------------- */}
      {activeStageTab === 'stage2' && levelGate.stage2Unlocked && (
        <div className="space-y-4">
          {/* 1. Study4 & YouTube Method Hub + Phiếu chữa đề */}
          <section className="card p-5 space-y-4 border-sage-border">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sage text-white">
                  Stage 2 · B1 → 6.0
                </span>
                <h2 className="text-base font-bold text-ink mt-1.5">Study4 & YouTube Method Hub</h2>
              </div>
              <a
                href="https://study4.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs py-1.5"
              >
                <span>{t('Mở Study4', 'Open Study4')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Method video checklist */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-muted">
                {t('Checklist phương pháp từng dạng bài Listening / Reading', 'Listening / Reading Method Checklist')} ({(gateState.methodVideoIds ?? []).length}/{STAGE2_METHOD_VIDEOS.length})
              </div>
              <div className="space-y-1.5">
                {STAGE2_METHOD_VIDEOS.map((vid) => {
                  const done = (gateState.methodVideoIds ?? []).includes(vid.id);
                  return (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => toggleMethodVideo(vid.id)}
                      className={`w-full text-left p-3 rounded-xl border flex items-start gap-2.5 transition-colors ${
                        done ? 'bg-sage-soft/50 border-sage-border' : 'bg-subtle/60 border-line hover:border-sage-border'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-ink">
                          [{vid.skill}] {vid.title}
                        </div>
                        <div className="text-[11px] text-muted">{vid.tipVi}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Phiếu chữa đề chuẩn Làm -> Chữa -> Học -> Lặp lại */}
            <form onSubmit={handleSaveStage2ReviewSheet} className="rounded-xl bg-subtle border border-line p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-ink">
                  {t('Phiếu chữa đề chuẩn (Làm → Chữa → Học → Lặp lại)', 'Test Review Sheet (Do → Review → Learn → Repeat)')}
                </h3>
                <span className="text-[11px] font-mono text-sage">
                  {t(
                    `Đã chữa ${levelGate.stage3Requirements.stage2ReviewCount}/5 đề mở Stage 3`,
                    `${levelGate.stage3Requirements.stage2ReviewCount}/5 reviewed to unlock Stage 3`
                  )}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  className="input-field py-2 text-xs"
                  placeholder={t('Tên đề / Part vừa làm (VD: Study4 Reading Passage 1)', 'Test / Part title (e.g. Study4 Reading Passage 1)')}
                  value={s2TestTitle}
                  onChange={(e) => setS2TestTitle(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="input-field py-2 text-xs"
                  placeholder={t('Kết quả (VD: 9/13 đúng · 69%)', 'Score (e.g. 9/13 · 69%)')}
                  value={s2ScoreNote}
                  onChange={(e) => setS2ScoreNote(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-coral">
                  {t('Bắt buộc gắn lý do sai (chọn 1 hoặc nhiều):', 'Select mistake reasons (1 or more):')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {MISTAKE_REASON_LABELS.map((r) => {
                    const active = s2Reasons.includes(r.id);
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() =>
                          setS2Reasons((prev) =>
                            prev.includes(r.id) ? prev.filter((x) => x !== r.id) : [...prev, r.id]
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs border font-medium ${
                          active
                            ? 'bg-coral-soft border-coral text-coral'
                            : 'bg-surface border-line text-muted hover:text-ink'
                        }`}
                      >
                        {uiLang === 'en' ? r.labelEn : r.labelVi}
                      </button>
                    );
                  })}
                </div>
              </div>

              <QuestionTypeBreakdownPicker
                defaultSkill="reading"
                entries={s2Breakdowns}
                onChange={setS2Breakdowns}
              />

              <input
                type="text"
                className="input-field py-2 text-xs"
                placeholder={t('Bài học rút ra / bẫy paraphrase cần nhớ (tự đẩy vào Sổ lỗi sai)...', 'Key takeaway / paraphrase trap to save to Error Log...')}
                value={s2KeyLesson}
                onChange={(e) => setS2KeyLesson(e.target.value)}
              />

              <div className="flex justify-end">
                <button type="submit" className="btn-primary text-xs py-2">
                  <Plus className="w-3.5 h-3.5" />
                  {t('Lưu phiếu chữa đề', 'Save Review Sheet')}
                </button>
              </div>
            </form>

            {stage2TestLogs.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-muted">
                  {t('Đề đã chữa gần đây', 'Recently reviewed tests')} ({stage2TestLogs.length})
                </div>
                {stage2TestLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="rounded-xl bg-surface border border-line px-3 py-2 text-xs flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-semibold text-ink">{log.title}</span>
                      {log.scoreSummary && <span className="text-sage font-mono ml-2">{log.scoreSummary}</span>}
                      {log.notesVi && <p className="text-muted mt-0.5">{log.notesVi}</p>}
                    </div>
                    <span className="text-[11px] text-coral">{log.mistakeReasons?.join(' · ')}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. Sổ Collocations tự nhiên + Cambridge Grammar Importer link */}
          <section className="card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-ink">
                  {t('Sổ Collocations tự nhiên (English Collocations in Use)', 'Natural Collocations Notebook (English Collocations in Use)')}
                </h2>
                <p className="text-xs text-muted">
                  {t('Ưu tiên cụm tự nhiên dễ áp dụng hơn thành ngữ rườm rà.', 'Prioritize natural, reusable collocations over forced idioms.')}
                </p>
              </div>
              <button type="button" onClick={() => navigate('/library')} className="btn-secondary text-xs py-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                {t('Nạp Cambridge Grammar (JSON)', 'Import Cambridge Grammar (JSON)')}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {stage2Collocations.map((col) => (
                <div key={col.id} className="rounded-xl bg-subtle border border-line p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-sage">{col.phrase}</span>
                    <button
                      type="button"
                      onClick={() => handleIncrementPhraseUsage(col)}
                      className="text-[11px] px-2 py-0.5 rounded-lg bg-surface border border-sage-border text-sage font-mono"
                    >
                      +1 ({col.usageCount})
                    </button>
                  </div>
                  <div className="text-xs font-medium text-ink">{col.meaningVi}</div>
                  <p className="text-xs text-muted italic">{col.example}</p>
                  <p className="text-[11px] text-blush">{col.naturalNoteVi}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Band Descriptors Explorer (5.0 -> 6.0 ONLY) */}
          <section className="card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-ink">
                {t('Band Descriptors Explorer (chỉ hiện mốc 5.0 → 6.0)', 'Band Descriptors Explorer (5.0 → 6.0 focus)')}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/practice?tab=writing')}
                className="text-xs font-semibold text-blush hover:underline"
              >
                {t('Mở Writing + Prompt AI 5.0→6.0 →', 'Open Writing + AI Grader 5.0→6.0 →')}
              </button>
            </div>
            <div className="space-y-2">
              {BAND_DESCRIPTORS_STAGE2.map((row) => (
                <div key={row.code} className="rounded-xl bg-subtle border border-line p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <div className="font-bold text-coral mb-0.5">{row.code} · Band 5.0</div>
                    <p className="text-muted leading-relaxed">{row.band5}</p>
                  </div>
                  <div>
                    <div className="font-bold text-sage mb-0.5">
                      {row.code} · Band 6.0 ({t('Mục tiêu', 'Target')})
                    </div>
                    <p className="text-ink leading-relaxed">{row.band6}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ---------------- STAGE 3 VIEW (6.0 -> 7.5, GATED) ---------------- */}
      {activeStageTab === 'stage3' && levelGate.stage3Unlocked && (
        <div className="space-y-4">
          {/* 1. Quy tắc 1 Test = 1 Deep Review */}
          <section className="card p-5 space-y-4 border-sage-border">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sage text-white">
                  Stage 3 · 6.0 → IELTS 7.5
                </span>
                <h2 className="text-base font-bold text-ink mt-1.5">
                  {t('Cambridge / Study4 Full Test — Quy tắc 1 Test = 1 Deep Review', 'Cambridge / Study4 Full Test — 1 Test = 1 Deep Review Rule')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/practice?tab=writing')}
                className="btn-secondary text-xs py-1.5 border-blush-border text-blush"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t('Mở Safe → Stretch Editor', 'Open Safe → Stretch Editor')}
              </button>
            </div>

            {levelGate.pendingDeepReviewTest ? (
              <div className="rounded-xl bg-coral-soft/75 border border-coral-border p-4 space-y-3">
                <div className="flex items-start gap-2 text-coral">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    {t(
                      'Đang khóa nút bắt đầu đề mới:',
                      'New test locked:'
                    )}{' '}
                    {t(
                      `Bạn vừa làm ${levelGate.pendingDeepReviewTest.title} nhưng chưa hoàn tất bước Chữa & rút lỗi sai vào Sổ lỗi sai.`,
                      `You logged ${levelGate.pendingDeepReviewTest.title} but haven't finished Deep Review & error extraction yet.`
                    )}
                  </div>
                </div>
                <QuestionTypeBreakdownPicker
                  defaultSkill="reading"
                  entries={s3Breakdowns}
                  onChange={setS3Breakdowns}
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    className="input-field py-2 text-xs flex-1"
                    placeholder={t(
                      'Ghi lỗi đắt giá nhất rút ra từ đề này (tự lưu vào Sổ lỗi sai)...',
                      'Log your most valuable takeaway/mistake from this test (auto-saved to Error Log)...'
                    )}
                    value={s3ReviewNote}
                    onChange={(e) => setS3ReviewNote(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => handleCompleteStage3DeepReview(levelGate.pendingDeepReviewTest!)}
                    className="btn-primary text-xs py-2 shrink-0"
                  >
                    {t('Hoàn tất Deep Review', 'Complete Deep Review')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleStartStage3FullTest} className="rounded-xl bg-subtle border border-line p-3.5 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  className="input-field py-2 text-xs flex-1"
                  placeholder={t('Tên đề full test mới (VD: Cambridge 18 Test 2)', 'New full test title (e.g. Cambridge 18 Test 2)')}
                  value={s3TestTitle}
                  onChange={(e) => setS3TestTitle(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="input-field py-2 text-xs sm:w-44"
                  placeholder={t('Điểm thô (VD: L 7.0 / R 7.5)', 'Raw score (e.g. L 7.0 / R 7.5)')}
                  value={s3ScoreSummary}
                  onChange={(e) => setS3ScoreSummary(e.target.value)}
                />
                <button type="submit" className="btn-primary text-xs py-2 shrink-0">
                  {t('Bắt đầu đề mới', 'Start New Test')}
                </button>
              </form>
            )}

            {stage3FullTests.length > 0 && (
              <div className="space-y-1.5">
                {stage3FullTests.slice(0, 5).map((item) => (
                  <div key={item.id} className="rounded-xl bg-surface border border-line px-3 py-2 text-xs flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-ink">{item.title}</span>
                      {item.scoreSummary && <span className="font-mono text-sage ml-2">{item.scoreSummary}</span>}
                      {item.notesVi && <p className="text-muted mt-0.5">{item.notesVi}</p>}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${item.completed ? 'bg-sage-soft text-sage' : 'bg-coral-soft text-coral'}`}>
                      {item.completed ? t('Đã Deep Review', 'Reviewed') : t('Chờ chữa', 'Pending Review')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. C1-C2 Academic Vocab & Natural Phrasing Lab */}
          <section className="card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-ink">
                  {t('Kho Cụm Từ Học Thuật C1–C2 & Diễn Đạt Tự Nhiên', 'C1–C2 Academic Vocab & Natural Phrasing Lab')}
                </h2>
                <p className="text-xs text-coral mt-0.5">
                  {t(
                    'Lưu ý: Dùng tự nhiên, đúng ngữ cảnh — tránh nhồi nhét idiom gượng ép.',
                    'Tip: Use naturally in context — never force awkward idioms.'
                  )}
                </p>
              </div>
              <button type="button" onClick={() => navigate('/library')} className="btn-secondary text-xs py-1.5">
                {t('Nạp thêm CSV / JSON', 'Import CSV / JSON')}
              </button>
            </div>

            <form onSubmit={handleAddStage3Phrase} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                className="input-field py-2 text-xs flex-1"
                placeholder={t(
                  'Cụm học thuật tự nhiên (VD: exacerbate existing inequalities)',
                  'Natural academic phrase (e.g. exacerbate existing inequalities)'
                )}
                value={newPhrase}
                onChange={(e) => setNewPhrase(e.target.value)}
              />
              <input
                type="text"
                className="input-field py-2 text-xs flex-1"
                placeholder={t('Nghĩa tiếng Việt ngắn gọn', 'Short meaning / note')}
                value={newPhraseMeaning}
                onChange={(e) => setNewPhraseMeaning(e.target.value)}
              />
              <button type="submit" className="btn-primary text-xs py-2 shrink-0">
                {t('Thêm cụm', 'Add Phrase')}
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {stage3Phrases.map((p) => (
                <div key={p.id} className="rounded-xl bg-subtle border border-line p-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-sage">{p.phrase}</span>
                    <button
                      type="button"
                      onClick={() => handleIncrementPhraseUsage(p)}
                      className="shrink-0 text-[11px] px-2 py-0.5 rounded-lg bg-sage-soft border border-sage-border text-sage font-mono font-semibold"
                      title={t('Ghi nhận đã dùng thành công trong Writing/Speaking', 'Log successful usage in Writing/Speaking')}
                    >
                      {t('Đã dùng', 'Used')}: {p.usageCount} (+1)
                    </button>
                  </div>
                  <div className="text-xs font-medium text-ink">{p.meaningVi}</div>
                  <p className="text-xs text-muted italic">{p.example}</p>
                  <p className="text-[11px] text-blush">{p.naturalNoteVi}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Full Official Band Descriptors (6.0 -> 7.0 -> 7.5 -> 8.0) */}
          <section className="card p-5 space-y-3">
            <h2 className="text-sm font-bold text-ink">Official Band Descriptors (6.0 → 7.0 → 7.5 → 8.0)</h2>
            <div className="space-y-2.5">
              {BAND_DESCRIPTORS_FULL.map((crit) => (
                <div key={crit.code} className="rounded-xl bg-subtle border border-line p-3 space-y-2">
                  <div className="text-xs font-bold text-sage">{crit.code} — {crit.name}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    {([6.0, 7.0, 7.5, 8.0] as const).map((b) => (
                      <div key={b} className="rounded-lg bg-surface border border-line p-2">
                        <span className="font-mono font-bold text-ink">Band {b.toFixed(1)}: </span>
                        <span className="text-muted">{crit.levels[b]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ---------------- 8.0 STRETCH TAB (GATED >= 7.0, minimal 1-line vision) ---------------- */}
      {activeStageTab === 'stretch8' && levelGate.stretch8Unlocked && (
        <section className="card p-5 border-blush-border bg-blush-soft/40 space-y-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blush text-white">
            {t('8.0 Stretch · Tầm nhìn dài hạn', '8.0 Stretch · Long-Term Vision')}
          </span>
          <p className="text-sm text-ink leading-relaxed">
            {t(
              'Từ 7.5 lên 8.0 là hành trình tinh chỉnh độ tự nhiên, loại bỏ các lỗi hóa thạch nhỏ cuối cùng (mạo từ, giới từ, sắc thái từ) và duy trì tư duy mạch lạc trong mọi chủ đề — vẫn giữ nhịp kỷ luật hằng ngày mà không làm loãng mục tiêu 7.5.',
              'Going from 7.5 to 8.0 is about polishing naturalness, eliminating remaining fossilized slips (articles, prepositions, register), and keeping cohesive reasoning across every topic — without losing your 7.5 focus.'
            )}
          </p>
        </section>
      )}

      {/* Dynamic Mastery Level Line Chart (7d / 30d) + 5-Stat RPG Radar Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.35fr,1fr] gap-4">
        <div className="card p-5 space-y-3 border-sage-border">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-ink">
                📈 {t('Biểu đồ dao động Active Level', 'Dynamic Active Level Trend')}
              </h2>
              <p className="text-[11px] text-muted">
                {t('Đường liền: Active Level · Đường nét đứt: Peak Level', 'Solid: Active Level · Dashed: Peak Level')}
              </p>
            </div>
            <div className="inline-flex rounded-full bg-subtle p-0.5 border border-line text-xs">
              {([7, 30] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setTrendRange(d)}
                  className={`px-2.5 py-1 rounded-full font-display font-bold ${
                    trendRange === d ? 'bg-sage text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  {d}{t(' ngày', 'd')}
                </button>
              ))}
            </div>
          </div>

          <LevelTrendChart series={levelTrendSeries} />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line text-xs">
            <span className="text-muted">
              {t('Hiện tại:', 'Active:')} <strong className="text-sage">Lv. {rpgState.activeLevel.toFixed(1)}</strong> ·{' '}
              {t('Đỉnh:', 'Peak:')} <strong className="text-butter-deep dark:text-butter">Lv. {rpgState.peakLevel.toFixed(1)}</strong>
            </span>
            {(rpgState.activeLevel < rpgState.peakLevel || memoryShield.rustyCount > 0) && (
              <button
                type="button"
                onClick={() => setRecoveryOpen(true)}
                className="text-xs font-display font-bold text-coral hover:underline"
              >
                {t('Đánh bóng hồi Lv 1.5x →', 'Polish for 1.5x Recovery →')}
              </button>
            )}
          </div>
        </div>

        <div className="card p-5 space-y-3 border-blush-border">
          <div>
            <h2 className="text-sm font-extrabold text-ink">
              🛡️ {t('5 Chỉ số Thực Chiến (Radar)', '5 Real Mastery Stats (Radar)')}
            </h2>
            <p className="text-[11px] text-muted">
              {t('Tính trực tiếp từ dữ liệu học thật (VOC · GRM · EAR · OUT · ACC)', 'Calculated directly from real IndexedDB progress')}
            </p>
          </div>
          <RadarStatsChart stats={rpgStats} />
        </div>
      </section>

      {/* IELTS Question-Type Diagnostics (Study4 / YouPass Style — Stage 2-3 Gated) */}
      <QuestionTypeDiagnosticsCard
        unlocked={levelGate.stage2Unlocked}
        onLockedClick={() => setLockedModalTarget('stage2')}
      />

      {/* 12-Species Botanical Garden OR 12-Badge Warrior Armory OR 12-Treasure Tàng Bảo Các (100% Shared Weekly Data!) */}
      <section
        className={`card p-5 space-y-4 border-sage-border ${
          isCultivation ? 'cultivation-jade-card' : isWarrior ? 'warrior-tactical-card' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-ink">
              {isCultivation
                ? t('☯️ Tàng Bảo Các (12 Bảo Vật Tiên Đạo)', '☯️ Treasure Pavilion (12 RTOC Relics)')
                : isWarrior
                  ? t('⚔️ Phòng Quân Công (12 Huy hiệu & Vũ khí)', '⚔️ War Armory (12 Tactical Badges)')
                  : t('🌿 Vườn Thực Vật Sưu Tập (12 loài cây)', '🌿 Botanical Garden Collection (12 Species)')}
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {isCultivation
                ? t(
                    `Đã thu thập ${unlockedSpeciesCount}/${RTOC_TREASURES.length} bảo vật · Mỗi tuần đạt ≥4 ngày tu luyện (kể cả ca đêm K3) khai mở thêm 1 bảo vật.`,
                    `${unlockedSpeciesCount}/${RTOC_TREASURES.length} treasures collected · Every week with ≥4 active days unlocks a new Dao relic.`
                  )
                : isWarrior
                  ? t(
                      `Đã mở khóa ${unlockedSpeciesCount}/${WARRIOR_ARMORY_ITEMS.length} quân công · Mỗi tuần đạt ≥4 ngày học (kể cả ca đêm K3) nhận thêm 1 huy hiệu chiến thuật.`,
                      `${unlockedSpeciesCount}/${WARRIOR_ARMORY_ITEMS.length} badges forged · Every week with ≥4 active days unlocks a new tactical weapon/insignia.`
                    )
                  : t(
                      `Đã trồng ${unlockedSpeciesCount}/${BOTANICAL_SPECIES.length} loài · Mỗi tuần đạt ≥4 ngày học (kể cả ca đêm K3) sẽ mở thêm 1 loài cây mới.`,
                      `${unlockedSpeciesCount}/${BOTANICAL_SPECIES.length} species collected · Every week with ≥4 active days unlocks a new botanical plant.`
                    )}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-sage-soft border border-sage-border text-xs font-display font-tactical-num font-bold text-sage">
            {cumulativeHours.totalHours}h / 500–800h
          </span>
        </div>

        {/* 12 Unique Static SVG Grid (Plants / Weapons / RTOC Treasures) */}
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          {(isCultivation ? RTOC_TREASURES : isWarrior ? WARRIOR_ARMORY_ITEMS : BOTANICAL_SPECIES).map((item, idx) => {
            const unlocked = idx < unlockedSpeciesCount;
            return (
              <div
                key={item.id}
                className={`${isWarrior ? 'rounded-xl' : 'rounded-2xl'} p-2.5 text-center border flex flex-col items-center gap-1 ${
                  unlocked
                    ? 'bg-sage-soft/50 border-sage-border'
                    : 'bg-subtle border-line opacity-75'
                }`}
              >
                {isCultivation ? (
                  <CultivationTreasureArt itemIndex={idx} unlocked={unlocked} className="w-12 h-12" />
                ) : isWarrior ? (
                  <WarriorArmoryArt itemIndex={idx} unlocked={unlocked} className="w-12 h-12" />
                ) : (
                  <BotanicalPlantArt speciesIndex={idx} unlocked={unlocked} className="w-12 h-12" />
                )}
                <div className="text-[11px] font-display font-bold text-ink truncate w-full" title={uiLang === 'en' ? item.nameEn : item.nameVi}>
                  {uiLang === 'en' ? item.nameEn : item.nameVi}
                </div>
                <div className="text-[10px] text-muted">
                  {unlocked ? t(`Tuần ${idx + 1} ✓`, `Wk ${idx + 1} ✓`) : t(`Tuần ${idx + 1}`, `Wk ${idx + 1}`)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Last 6 Weeks Compact Consistency Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
          {weeklyGarden.map((wk, idx) => (
            <div
              key={idx}
              className={`rounded-xl px-2 py-1.5 text-center border text-[10px] ${
                wk.pct >= 100
                  ? 'bg-sage-soft border-sage-border text-sage font-bold'
                  : wk.isCurrent
                    ? 'bg-blush-soft border-blush-border text-blush font-bold'
                    : 'bg-subtle border-line text-muted'
              }`}
            >
              <div className="truncate">{wk.label}</div>
              <div>
                {wk.activeDays}/7{t('n', 'd')} · {Math.round((wk.totalMinutes / 60) * 10) / 10}h
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-subtle border border-line p-3 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between text-xs gap-1">
            <span className="font-semibold text-ink">
              {t('Quãng đường tích lũy thực tế đến mốc 6.5–7.5', 'Cumulative real hours toward IELTS 6.5–7.5')}
            </span>
            <span className="font-display font-bold text-sage">
              {Math.round(((cumulativeHours.totalMinutes - cumulativeHours.immersionMinutes) / 60) * 10) / 10}h {t('chủ động', 'active')} + {Math.round((cumulativeHours.immersionMinutes / 60) * 10) / 10}h Immersion = {cumulativeHours.totalHours}h
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill-sage"
              style={{ width: `${Math.max(cumulativeHours.totalHours > 0 ? 4 : 0, cumulativeHours.progressPct)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Evolution Roadmap up to Lv. 999 (17 Realms in Cultivation | 6 Tiers in Botanical & Warrior) */}
      <section
        className={`card p-5 space-y-3 border-butter-border ${
          isCultivation ? 'cultivation-jade-card' : isWarrior ? 'warrior-tactical-card' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-ink">
              {isCultivation
                ? t('☯️ 17 Cảnh Giới Tiên Đạo RTOC (Lv. 1 → 999+ · Mở trần sau 999)', '☯️ 17 RTOC Immortal Realms (Lv. 1 → 999+ · Open Cap)')
                : isWarrior
                  ? t('⚔️ Lộ trình Tiến hóa 9 Bậc Phương Đông (Lv. 1 → 999+)', '⚔️ 9-Tier Eastern Warrior Evolution (Lv. 1 → 999+)')
                  : t('🌿 Lộ trình Tiến hóa 9 Bậc Thiên Nhiên (Lv. 1 → 999+)', '🌿 9-Tier Nature Evolution (Lv. 1 → 999+)')}
            </h2>
            <p className="text-[11px] text-muted mt-0.5">
              {isCultivation
                ? t(
                    'Tiểu Cảnh (1–100) → Trung Cảnh (101–400) → Chân Tiên (401–600) → Đỉnh Tiên Đạo (601–999) → vượt 999 mở Chân Đế • Cảnh 2+ ★.',
                    'Minor (1–100) → Middle (101–400) → True Immortal (401–600) → Transcendent Peak (601–999) → 999+ True Emperor Realm 2+ ★.'
                  )
                : isWarrior
                  ? t(
                      '9 bậc cổ trang phương Đông từ Dân Binh → Hoàng Đế · Vượt Lv. 999 mở tiếp Hoàng Đế • Cảnh 2+ ★.',
                      '9 Eastern Warrior tiers from Militia → Emperor · Past Lv. 999 unlocks Emperor Realm 2+ ★.'
                    )
                  : t(
                      '9 bậc phát triển tự nhiên từ Hạt Mầm → Thế Giới Thụ · Vượt Lv. 999 mở tiếp Thế Giới Thụ • Tầng 2+ ★.',
                      '9 Nature tiers from Dew Seed → World Tree · Past Lv. 999 unlocks World Tree Tier 2+ ★.'
                    )}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-butter-soft border border-butter-border text-xs font-display font-tactical-num font-bold text-butter-deep dark:text-butter">
            {isCultivation
              ? `${getCultivationRealm(rpgState.activeLevel).fullTitleVi} · Lv. ${rpgState.activeLevel.toFixed(1)}`
              : `Lv. ${rpgState.activeLevel.toFixed(1)} / 999`}
          </span>
        </div>

        {isCultivation ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {RTOC_IMMORTAL_REALMS.map((rm) => {
              const currentRealm = getCultivationRealm(rpgState.activeLevel);
              const isCurrent = rm.id === currentRealm.id;
              const reached = rpgState.activeLevel >= rm.minLv;
              return (
                <div
                  key={rm.id}
                  className={`rounded-2xl p-2.5 border text-left space-y-0.5 ${
                    isCurrent
                      ? 'bg-sage-soft border-sage border-b-2'
                      : rm.isExpansion
                        ? 'bg-subtle/75 border-dashed border-butter-border opacity-85'
                        : reached
                          ? 'bg-surface border-sage-border'
                          : 'bg-subtle border-line opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className={isCurrent ? 'text-sage font-bold' : 'text-muted'}>
                      #{rm.index} · Lv.{rm.minLv}–{rm.maxLv}
                    </span>
                    {rm.isExpansion && <Lock className="w-3 h-3 text-butter-deep dark:text-butter" />}
                  </div>
                  <div className="text-xs font-display font-extrabold text-ink leading-tight">
                    {uiLang === 'en' ? rm.nameEn : rm.nameVi}
                  </div>
                  <div className="text-[10px] text-muted">
                    {isCurrent ? `${currentRealm.subStageVi} · ` : ''}
                    {rm.bandLabel}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-2">
            {(isWarrior ? WARRIOR_9_TIERS : SCHOLAR_9_TIERS).map((tierInfo) => {
              const activeTierObj = isWarrior
                ? getWarriorAvatarTier(rpgState.activeLevel)
                : getScholarAvatarTier(rpgState.activeLevel);
              const isCurrent = tierInfo.tier === activeTierObj.tier;
              const reached = rpgState.activeLevel >= tierInfo.minLv;
              return (
                <div
                  key={tierInfo.tier}
                  className={`${isWarrior ? 'rounded-xl' : 'rounded-2xl'} p-2.5 border text-left space-y-1 ${
                    isCurrent
                      ? 'bg-sage-soft border-sage border-b-2'
                      : tierInfo.isExpansion
                        ? 'bg-subtle/75 border-dashed border-butter-border opacity-85'
                        : reached
                          ? 'bg-surface border-sage-border'
                          : 'bg-subtle border-line opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className={isCurrent ? 'text-sage font-bold' : 'text-muted'}>
                      #{tierInfo.tier} · {tierInfo.rangeLabel}
                    </span>
                    {tierInfo.isExpansion && <Lock className="w-3 h-3 text-butter-deep dark:text-butter" />}
                  </div>
                  <div className="text-xs font-display font-extrabold text-ink leading-tight">
                    {isCurrent && activeTierObj.ascensionTier
                      ? `${uiLang === 'en' ? activeTierObj.titleEn : activeTierObj.titleVi} ★`
                      : uiLang === 'en'
                        ? tierInfo.titleEn
                        : tierInfo.titleVi}
                  </div>
                  <div className="text-[10px] text-muted leading-snug">{tierInfo.descVi}</div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Shared 6-Companion Roster (Works across all 3 Skins & synced to Gist) */}
      <section
        className={`card p-5 space-y-3 border-sage-border ${
          isCultivation ? 'cultivation-jade-card' : isWarrior ? 'warrior-tactical-card' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-ink">
              🤝 {t('6 Đồng Minh Đồng Hành (Dùng chung 3 giao diện)', '6 Study Companions (Shared Across All 3 Skins)')}
            </h2>
            <p className="text-[11px] text-muted mt-0.5">
              {t(
                'Tự mở khóa theo thành tích học thật & đồng bộ lên GitHub Gist. Chạm vào đồng minh đã mở để xuất hiện cùng Hero Card.',
                'Auto-unlocked by real study milestones & synced to GitHub Gist. Tap any unlocked ally to feature beside your Hero Card.'
              )}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-sage-soft border border-sage-border text-xs font-display font-bold text-sage">
            {unlockedAllyIds.length}/{COMPANIONS.length} {t('đã mở', 'unlocked')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {COMPANIONS.map((ally) => {
            const prog = companionProgress.find((p) => p.id === ally.id);
            const unlocked = Boolean(prog?.unlocked);
            const isSelected = activeAllyId === ally.id;
            const idSkin = ally.skins[skinMode] ?? ally.skins.botanical;
            return (
              <button
                key={ally.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && setActiveAlly(ally.id)}
                className={`${isWarrior ? 'rounded-xl' : 'rounded-2xl'} p-3 border text-left transition-colors flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-sage-soft border-sage border-b-2'
                    : unlocked
                      ? 'bg-surface border-line hover:border-sage-border'
                      : 'bg-subtle/75 border-dashed border-line opacity-80 cursor-not-allowed'
                }`}
              >
                <CompanionAvatarArt allyId={ally.id} skinMode={skinMode} locked={!unlocked} className="w-11 h-11 shrink-0" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-display font-extrabold text-ink truncate">
                      {uiLang === 'en' ? idSkin.nameEn : idSkin.nameVi}
                    </span>
                    {isSelected ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-sage text-white shrink-0">
                        {t('Đang chọn', 'Active')}
                      </span>
                    ) : !unlocked ? (
                      <Lock className="w-3 h-3 text-muted shrink-0" />
                    ) : null}
                  </div>
                  <div className="text-[11px] font-semibold text-sage truncate">
                    {uiLang === 'en' ? idSkin.roleEn : idSkin.roleVi}
                  </div>
                  <div className="text-[10px] text-muted">
                    {uiLang === 'en' ? ally.unlockConditionEn : ally.unlockConditionVi}
                    {!unlocked && prog ? ` (${prog.current}/${prog.target})` : ''}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Study Passport Stamps (Botanical) OR Red Square Seals (Warrior) OR Đạo Ấn/Phù Triện (Cultivation) */}
      <section
        className={`card paper-letter-sheet p-5 space-y-4 border-blush-border ${
          isCultivation ? 'cultivation-jade-card' : isWarrior ? 'warrior-tactical-card' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-ink">
              {isCultivation
                ? t('☯️ Đạo Ấn / Phù Triện (Mốc Độ Kiếp & Chuỗi)', '☯️ Dao Seals & Talismans (Milestones)')
                : isWarrior
                  ? t('🟥 Ấn Triện Vuông Đỏ Chu Sa (Quân Công)', '🟥 Vermilion Square Seals (Campaign Milestones)')
                  : t('📮 Hộ chiếu Con Dấu (Study Passport)', '📮 Study Passport Stamps')}
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {isCultivation
                ? t(
                    'Khắc Đạo Ấn khi đạt chuỗi 7 / 14 / 30 / 60 ngày, vượt Lôi Kiếp Boss hoặc phi thăng cảnh giới mới.',
                    'Earn static Dao Seals for 7 / 14 / 30 / 60-day streaks, Tribulation Boss clears, and new realms.'
                  )
                : isWarrior
                  ? t(
                      'Đóng ấn triện đỏ chu sa khi đạt chuỗi 7 / 14 / 30 / 60 ngày, hạ Cổng Thành Boss hoặc khai mở chiến tuyến mới.',
                      'Earn static vermilion square seals for 7 / 14 / 30 / 60-day streaks, Boss Gate clears, and new campaign realms.'
                    )
                  : t(
                      'Đóng dấu bưu điện vintage khi đạt chuỗi 7 / 14 / 30 / 60 ngày, hạ Ải Boss hoặc mở khóa Stage mới.',
                      'Earn static vintage postal stamps for 7 / 14 / 30 / 60-day streaks, Boss clears, and Stage unlocks.'
                    )}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-blush-soft border border-blush-border text-xs font-display font-bold text-blush">
            {passportStamps.filter((s) => s.unlocked).length} / {passportStamps.length}{' '}
            {isCultivation ? t('đạo ấn', 'seals') : isWarrior ? t('ấn triện', 'seals') : t('con dấu', 'stamps')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {passportStamps.map((st) => (
            <div
              key={st.id}
              className={`${isWarrior ? 'rounded-xl' : 'rounded-2xl'} p-3 border flex flex-col items-center justify-center gap-1 ${
                st.unlocked ? 'bg-surface border-line' : 'bg-subtle/70 border-dashed border-line'
              }`}
            >
              {isCultivation ? (
                <DaoSealStampArt
                  label={st.title}
                  sublabel={`${st.subtitle} · ${st.dateLabel}`}
                  earned={st.unlocked}
                />
              ) : isWarrior ? (
                <SquareSealStampArt
                  label={st.title}
                  sublabel={`${st.subtitle} · ${st.dateLabel}`}
                  earned={st.unlocked}
                />
              ) : (
                <PassportStampArt
                  shape={st.shape}
                  tone={st.tone}
                  label={st.title}
                  sublabel={`${st.subtitle} · ${st.dateLabel}`}
                  earned={st.unlocked}
                />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 7-Day Shift & Study History */}
      <section className="card p-5 space-y-3">
        <h2 className="text-sm font-bold text-ink">
          {t('Lịch sử đi ca & học tập 7 ngày gần nhất', 'Last 7 days · Shift & study history')}
        </h2>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {last7Days.map((d) => (
            <div
              key={d.dateStr}
              className={`rounded-xl p-2 text-center border ${
                d.completed ? 'bg-sage-soft border-sage-border' : 'bg-subtle border-line'
              }`}
            >
              <div className="text-[11px] font-mono text-muted">{d.shortDate}</div>
              <div
                className={`text-xs font-bold mt-1 ${
                  d.shift === 'K3' ? 'text-coral' : d.completed ? 'text-sage' : 'text-ink'
                }`}
              >
                {d.shift ? (uiLang === 'en' ? SHIFT_META[d.shift].shortLabelEn : SHIFT_META[d.shift].shortLabel) : '—'}
              </div>
              <div className="text-[10px] text-muted mt-0.5">
                {d.minutes > 0 ? `${d.minutes}${t('p', 'm')}` : d.completed ? t('Xong', 'Done') : `0${t('p', 'm')}`}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Error Tags Bar Chart */}
      <section className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">{t('Biểu đồ Top lỗi sai theo nhãn', 'Top Error Tags Breakdown')}</h2>
          <span className="text-xs text-muted">
            {t('Tổng', 'Total')} {errorLogs.length} {t('mục', 'items')}
          </span>
        </div>
        <div className="space-y-2.5">
          {errorTagStats.counts.map((row) => (
            <div key={row.tag} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-ink">{row.tag}</span>
                <span className="font-mono text-muted">{row.count}</span>
              </div>
              <div className="h-2.5 rounded-full bg-subtle overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${row.count > 0 ? 'bg-coral' : 'bg-line'}`}
                  style={{ width: `${row.count > 0 ? Math.max(8, Math.round((row.count / errorTagStats.max) * 100)) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Diagnostic Log & IELTS Band Tracker */}
      <section className="card p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-ink">
            {t('Diagnostic Log & Điểm tự test 4 kỹ năng (A2 → IELTS)', 'Diagnostic Log & 4-Skill Band Tracker (A2 → IELTS)')}
          </h2>
          <p className="text-xs text-muted mt-0.5">
            {t(
              'Ghi kết quả tự test trên YouPass / Study4 / Cambridge. Đạt Overall ≥ 4.5 (hoặc Study4/YouPass ≥ 50%) sẽ tự mở khóa Stage 2; đạt ≥ 6.0 (+ 5 lượt review Stage 2) sẽ tự mở Stage 3.',
              'Log self-test scores from YouPass / Study4 / Cambridge. Overall ≥ 4.5 (or Study4/YouPass ≥ 50%) unlocks Stage 2; ≥ 6.0 (+ 5 Stage 2 reviews) unlocks Stage 3.'
            )}
          </p>
        </div>

        <form onSubmit={handleAddScore} className="rounded-xl bg-subtle border border-line p-3.5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              className="input-field py-2 text-xs"
              placeholder={t('Tên bài test (VD: Study4 Mini Test 1)', 'Test label (e.g. Study4 Mini Test 1)')}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
            <input
              type="number"
              min={0}
              max={100}
              className="input-field py-2 text-xs font-mono"
              placeholder={t('% đúng Study4/YouPass (tùy chọn)', 'Study4/YouPass % score (optional)')}
              value={study4Percent}
              onChange={(e) => setStudy4Percent(e.target.value)}
            />
            <input
              type="text"
              className="input-field py-2 text-xs"
              placeholder={t('Ghi chú ngắn (tùy chọn)', 'Short note (optional)')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'Listening', val: listening, set: setListening },
              { label: 'Reading', val: reading, set: setReading },
              { label: 'Writing', val: writing, set: setWriting },
              { label: 'Speaking', val: speaking, set: setSpeaking }
            ].map((f) => (
              <label key={f.label} className="block space-y-1">
                <span className="text-[11px] text-muted">{f.label}</span>
                <input
                  type="number"
                  min={0}
                  max={9}
                  step={0.5}
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="input-field py-1.5 text-xs font-mono"
                />
              </label>
            ))}
          </div>
          <div className="flex justify-end">
            <button type="submit" className="btn-primary text-xs py-2">
              <Plus className="w-3.5 h-3.5" />
              {t('Lưu mốc điểm chẩn đoán', 'Save Diagnostic Score')}
            </button>
          </div>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-2 pr-2 font-semibold">{t('Ngày / Mốc', 'Date / Milestone')}</th>
                <th className="py-2 px-1.5 font-mono text-center">L</th>
                <th className="py-2 px-1.5 font-mono text-center">R</th>
                <th className="py-2 px-1.5 font-mono text-center">W</th>
                <th className="py-2 px-1.5 font-mono text-center">S</th>
                <th className="py-2 px-1.5 font-mono text-center">Overall</th>
                <th className="py-2 pl-1"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {mockScores.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-2">
                    <div className="font-medium text-ink">
                      {s.label}
                      {s.study4Percent !== undefined && (
                        <span className="ml-1.5 text-[11px] font-mono text-blush">({s.study4Percent}%)</span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted">{s.date}{s.note ? ` · ${s.note}` : ''}</div>
                  </td>
                  <td className="py-2.5 px-1.5 font-mono text-center">{s.listening.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 font-mono text-center">{s.reading.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 font-mono text-center">{s.writing.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 font-mono text-center">{s.speaking.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 font-mono text-center">
                    <span className="px-2 py-0.5 rounded-md bg-sage-soft text-sage font-bold">
                      {s.overall.toFixed(1)}
                    </span>
                  </td>
                  <td className="py-2.5 pl-1 text-right">
                    <button
                      type="button"
                      onClick={() => db.mockScores.delete(s.id)}
                      className="p-1 text-muted hover:text-coral"
                      aria-label="Xóa mốc điểm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <QuickLinksStrip context="progress" title={t('Bài tự test chẩn đoán & NotebookLM phương pháp', 'Diagnostic Tests & NotebookLM Methods')} />

      {/* Locked Gate Modal */}
      {lockedModalTarget && (
        <LockedGateModal
          target={lockedModalTarget}
          levelGate={levelGate}
          onClose={() => setLockedModalTarget(null)}
        />
      )}
    </div>
  );
};
