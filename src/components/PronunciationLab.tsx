import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2 } from 'lucide-react';
import { IPA_44_CHART, VIETNAMESE_PRONUNCIATION_DRILLS, type IpaSoundItem } from '../data/seedIntensive';
import { useApp } from '../context/AppContext';
import { CassetteWaveformArt } from './BotanicalIllustrations';
import { speakText } from '../utils/tts';

export const PronunciationLab: React.FC = () => {
  const { t, showToast } = useApp();
  const [selectedSound, setSelectedSound] = useState<IpaSoundItem>(IPA_44_CHART[0]);
  const [selectedDrillId, setSelectedDrillId] = useState(VIETNAMESE_PRONUNCIATION_DRILLS[0].id);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recErr, setRecErr] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      recorderRef.current?.stop();
    };
  }, [audioUrl]);

  const activeDrill =
    VIETNAMESE_PRONUNCIATION_DRILLS.find((d) => d.id === selectedDrillId) ?? VIETNAMESE_PRONUNCIATION_DRILLS[0];

  const handleTapSound = (item: IpaSoundItem) => {
    setSelectedSound(item);
    speakText(item.example, { rate: 0.9 });
  };

  const startRec = async () => {
    setRecErr(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setRecErr(t('Trình duyệt không hỗ trợ ghi âm hoặc chưa bật HTTPS.', 'Microphone recording is unsupported or requires HTTPS.'));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((tr) => tr.stop());
      };
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
    } catch {
      setRecErr(t('Không truy cập được micro. Hãy cấp quyền Micro cho trình duyệt.', 'Cannot access microphone. Please grant mic permission.'));
    }
  };

  const stopRec = () => {
    recorderRef.current?.stop();
    setRecording(false);
    showToast(t('Đã lưu bản ghi âm IPA — nghe đối chiếu với mẫu ngay nhé!', 'Recording saved — compare with the model!'), 'sage');
  };

  return (
    <div className="space-y-5">
      {/* 1. Interactive 44 IPA Sounds Chart */}
      <section className="card p-5 space-y-4">
        <div>
          <span className="inline-block text-[11px] font-display font-bold px-2.5 py-0.5 rounded-full bg-sage-soft text-sage border border-sage-border mb-1">
            Stage 1 · Pronunciation & IPA Lab
          </span>
          <h2 className="text-base font-extrabold text-ink">
            {t('Bảng 44 âm IPA (chạm để nghe mẫu + khẩu hình tiếng Việt)', '44 IPA Sounds Chart (tap to hear + mouth guide)')}
          </h2>
        </div>

        {/* Selected sound callout — Minimalist Cassette Acoustic Deck */}
        <div className="paper-cassette rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-surface border border-sage-border font-mono text-lg font-bold text-sage flex items-center justify-center shrink-0">
                /{selectedSound.symbol}/
              </span>
              <div className="min-w-0">
                <div className="text-sm font-bold text-ink">
                  {t('Mẫu:', 'Example:')} <span className="text-sage">{selectedSound.example}</span>
                </div>
                <p className="text-xs text-ink/85 leading-relaxed mt-0.5">{selectedSound.mouthVi}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => speakText(selectedSound.example, { rate: 0.85 })}
              className="p-2.5 rounded-full bg-surface border border-sage-border text-sage shrink-0 active:scale-95"
              aria-label="Play IPA example"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          <CassetteWaveformArt className="w-full h-6 opacity-85" />
        </div>

        {/* 3 IPA groups */}
        {(
          [
            { key: 'monophthong', label: t('12 Nguyên âm đơn (Monophthongs)', '12 Monophthongs'), pill: 'bg-sage-soft border-sage-border text-sage' },
            { key: 'diphthong', label: t('8 Nguyên âm đôi (Diphthongs)', '8 Diphthongs'), pill: 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter' },
            { key: 'consonant', label: t('24 Phụ âm (Consonants)', '24 Consonants'), pill: 'bg-blush-soft border-blush-border text-blush' }
          ] as const
        ).map((grp) => (
          <div key={grp.key} className="space-y-1.5">
            <div className="text-xs font-display font-bold text-muted">{grp.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {IPA_44_CHART.filter((s) => s.group === grp.key).map((s) => {
                const active = selectedSound.symbol === s.symbol;
                return (
                  <button
                    key={s.symbol}
                    type="button"
                    onClick={() => handleTapSound(s)}
                    className={`min-w-[44px] px-2.5 py-1.5 rounded-xl border text-center transition-all active:scale-95 ${
                      active ? `${grp.pill} font-bold ring-2 ring-sage/20` : 'bg-subtle border-line text-ink hover:border-sage-border'
                    }`}
                  >
                    <div className="font-mono text-xs font-semibold">{s.symbol}</div>
                    <div className="text-[10px] text-muted">{s.example}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {/* 2. 6 Top Vietnamese Learner Pronunciation Traps + Record & Compare */}
      <section className="card p-5 space-y-4">
        <div>
          <h2 className="text-base font-extrabold text-ink">
            {t('6 nhóm lỗi phát âm người Việt hay mắc nhất', '6 Top Vietnamese Pronunciation Traps')}
          </h2>
          <p className="text-xs text-muted mt-0.5">
            {t('Mỗi nhóm gồm 5 từ + 2 câu mẫu + ghi âm đối chiếu trực tiếp.', '5 target words + 2 practice sentences + instant voice comparison.')}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {VIETNAMESE_PRONUNCIATION_DRILLS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDrillId(d.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-display font-bold border ${
                activeDrill.id === d.id
                  ? 'bg-coral-soft border-coral text-coral'
                  : 'bg-subtle border-line text-muted hover:text-ink'
              }`}
            >
              {d.title}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-subtle border border-line p-4 space-y-3.5">
          <div>
            <div className="text-sm font-bold text-ink">{activeDrill.title}</div>
            <p className="text-xs text-muted mt-0.5">{activeDrill.subtitleVi}</p>
            <p className="text-xs text-sage font-medium mt-1">{t('Mẹo khẩu hình:', 'Mouth guide:')} {activeDrill.tipVi}</p>
          </div>

          {/* 5 Target Words */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {activeDrill.words.map((w) => (
              <button
                key={w.word}
                type="button"
                onClick={() => speakText(w.word, { rate: 0.9 })}
                className="rounded-2xl bg-surface border border-line p-2.5 text-center hover:border-sage transition-colors active:scale-95"
              >
                <div className="text-sm font-bold text-ink">{w.word}</div>
                <div className="font-mono text-[11px] text-sage mt-0.5">{w.ipa}</div>
              </button>
            ))}
          </div>

          {/* 2 Practice Sentences */}
          <div className="space-y-2">
            {activeDrill.sentences.map((sent, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-surface border border-line px-3.5 py-2.5 flex items-center justify-between gap-2"
              >
                <p className="text-sm text-ink">{sent}</p>
                <button
                  type="button"
                  onClick={() => speakText(sent, { rate: 0.95 })}
                  className="p-2 rounded-full bg-sage-soft text-sage shrink-0"
                  aria-label="Play sentence"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Record & Compare */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line">
            <span className="text-xs text-muted">
              {t('Ghi âm đọc lại 5 từ + 2 câu trên rồi nghe đối chiếu với mẫu:', 'Record yourself reading the words & sentences, then compare:')}
            </span>
            {!recording ? (
              <button type="button" onClick={startRec} className="btn-blush text-xs py-2">
                <Mic className="w-3.5 h-3.5" />
                {t('Ghi âm đối chiếu', 'Record voice')}
              </button>
            ) : (
              <button type="button" onClick={stopRec} className="btn-primary bg-coral border-coral-deep text-xs py-2">
                <Square className="w-3.5 h-3.5" />
                {t('Dừng ghi', 'Stop')}
              </button>
            )}
          </div>

          {recErr && <div className="text-xs text-coral">{recErr}</div>}
          {audioUrl && <audio controls src={audioUrl} className="w-full h-9" />}
        </div>
      </section>
    </div>
  );
};
