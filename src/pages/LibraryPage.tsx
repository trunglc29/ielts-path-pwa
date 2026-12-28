import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  Globe,
  Lock,
  ShieldCheck,
  Unlock,
  Upload
} from 'lucide-react';
import { db } from '../db/database';
import { dataService } from '../services/dataService';
import { useApp } from '../context/AppContext';
import type {
  BackupPayload,
  DictationLesson,
  GrammarUnit,
  ReadingPassage,
  VocabCard
} from '../types/models';
import { getLocalDateString } from '../utils/shiftEngine';

function parseDelimitedText(text: string): { delimiter: string; rows: string[][] } {
  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  if (lines.length === 0) return { delimiter: ',', rows: [] };

  // Detect tab (Anki default) vs comma vs semicolon
  const sample = lines[0];
  const delimiter = sample.includes('\t') ? '\t' : sample.includes(';') && !sample.includes(',') ? ';' : ',';

  const rows = lines.map((line) => {
    if (delimiter === '\t') return line.split('\t').map((c) => c.trim().replace(/^"|"$/g, ''));
    const cols: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === delimiter && !inQuotes) {
        cols.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return cols;
  });

  return { delimiter, rows };
}

const SAMPLE_JSON_TEMPLATES = {
  grammar: {
    type: 'grammar',
    items: [
      {
        id: 'cam-u1-present',
        trackId: 'en-ielts',
        stage: 2,
        groupId: 'advanced',
        groupName: 'Giai đoạn 2 — Cambridge Grammar for IELTS',
        unitRange: 'Cam Unit 1',
        title: 'Present Tenses in Academic Context',
        titleVi: 'Thì hiện tại trong ngữ cảnh học thuật IELTS',
        summaryVi: 'Dùng Hiện tại đơn mô tả biểu đồ tĩnh, quy trình và lập luận Task 2.',
        formulas: ['The chart illustrates...', 'Data shows that...'],
        keyRulesVi: ['Mô tả xu hướng chung trong Task 1 khi không có năm quá khứ → dùng Present Simple.'],
        commonMistakeVi: 'Quên chia -s với chủ ngữ "The percentage of..." (số ít).',
        weakFlag: false,
        personalSentences: [],
        exercises: [
          {
            id: 'cam1-q1',
            prompt: 'The bar chart _____ the proportion of commuters using public transport.',
            type: 'choice',
            options: ['illustrate', 'illustrates', 'illustrating'],
            answer: 'illustrates',
            explanationVi: 'Chủ ngữ số ít "The bar chart" → illustrates.'
          }
        ]
      }
    ]
  },
  dictation: {
    type: 'dictation',
    items: [
      {
        id: 'dict-ielts-sample',
        trackId: 'en-ielts',
        stage: 2,
        level: 'Band 6.5',
        title: 'Public Transport Investment',
        topic: 'IELTS Listening Part 4 Bridge',
        sentences: [
          'Expanding underground rail networks reduces urban traffic congestion.',
          'However, initial construction costs often exceed early government estimates.'
        ]
      }
    ]
  },
  reading: {
    type: 'reading',
    items: [
      {
        id: 'read-ielts-sample',
        trackId: 'en-ielts',
        stage: 3,
        level: 'Band 7.5',
        title: 'Remote Work and Urban Productivity',
        topic: 'IELTS Academic Reading Practice',
        paragraphs: [
          'The rapid adoption of hybrid schedules has reshaped commuter patterns across major metropolitan regions.',
          'While flexible hours reduce daily transit fatigue, managers still debate how spontaneous teamwork can be preserved.'
        ],
        vocabHints: {
          metropolitan: { ipa: '/ˌmetrəˈpɒlɪtən/', meaningVi: 'thuộc đô thị lớn' }
        },
        questions: [
          {
            id: 'rs-q1',
            question: 'What benefit of flexible hours is mentioned?',
            options: ['Lower office rent', 'Reduced daily transit fatigue', 'Higher salaries'],
            answer: 'Reduced daily transit fatigue',
            explanationVi: 'Đoạn 2 nêu rõ "reduce daily transit fatigue".'
          }
        ]
      }
    ]
  }
};

export const LibraryPage: React.FC = () => {
  const { settings, updateSettings, setActiveTrack, showToast } = useApp();

  // CSV/TSV Importer state
  const [rawDelimited, setRawDelimited] = useState('');
  const [hasHeader, setHasHeader] = useState(true);
  const [targetBook, setTargetBook] = useState(1);
  const [defaultUnit, setDefaultUnit] = useState(3);
  const [colWord, setColWord] = useState(0);
  const [colMeaning, setColMeaning] = useState(1);
  const [colIpa, setColIpa] = useState(2);
  const [colExample, setColExample] = useState(3);
  const [colUnit, setColUnit] = useState(-1);

  // JSON Content Importer state
  const [jsonType, setJsonType] = useState<'grammar' | 'dictation' | 'reading'>('grammar');
  const [jsonText, setJsonText] = useState('');
  const [jsonValidation, setJsonValidation] = useState<{ ok: boolean; message: string } | null>(null);

  // Backup import mode
  const [backupMode, setBackupMode] = useState<'merge' | 'replace'>('merge');

  const parsedCsv = useMemo(() => parseDelimitedText(rawDelimited), [rawDelimited]);
  const previewRows = useMemo(() => {
    const dataRows = hasHeader ? parsedCsv.rows.slice(1) : parsedCsv.rows;
    return dataRows.slice(0, 5);
  }, [parsedCsv.rows, hasHeader]);

  const maxColumns = useMemo(() => {
    return parsedCsv.rows.reduce((max, r) => Math.max(max, r.length), 0);
  }, [parsedCsv.rows]);

  const handleCsvFileUpload = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    setRawDelimited(text);
    showToast(`Đã đọc file "${file.name}"`, 'sage');
  };

  const handleImportVocab = async () => {
    const dataRows = hasHeader ? parsedCsv.rows.slice(1) : parsedCsv.rows;
    if (dataRows.length === 0) return;

    const today = getLocalDateString();
    const now = new Date().toISOString();
    const cards: VocabCard[] = [];

    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i];
      const word = row[colWord]?.trim();
      const meaning = row[colMeaning]?.trim();
      if (!word || !meaning) continue;

      const ipa = colIpa >= 0 ? row[colIpa]?.trim() || '' : '';
      const example = colExample >= 0 ? row[colExample]?.trim() || '' : '';
      const rawUnit = colUnit >= 0 ? row[colUnit]?.trim() : '';
      const parsedUnit = rawUnit ? Number(rawUnit.replace(/\D/g, '')) || defaultUnit : defaultUnit;

      const regex = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      const clozeSentence =
        example && regex.test(example)
          ? example.replace(regex, '_____')
          : `Use the word (${meaning}): _____`;

      cards.push({
        id: `${settings.activeTrack}-b${targetBook}-u${parsedUnit}-${word.toLowerCase().replace(/\s+/g, '-')}-${i}`,
        trackId: settings.activeTrack,
        book: targetBook,
        unit: parsedUnit,
        word,
        pronunciation: ipa,
        pos: 'word',
        meaningVi: meaning,
        example: example || `Example with "${word}".`,
        clozeSentence,
        clozeAnswer: word,
        tags: [`Book-${targetBook}`, `Unit-${parsedUnit}`, 'Imported'],
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        dueDate: today,
        lapses: 0,
        suspended: false,
        isNew: true,
        createdAt: now
      });
    }

    if (cards.length === 0) {
      showToast('Không tìm thấy dòng hợp lệ. Kiểm tra lại thứ tự cột Mặt trước / Mặt sau.', 'coral');
      return;
    }

    await db.vocabCards.bulkPut(cards);
    setRawDelimited('');
    showToast(`Đã nạp thành công ${cards.length} thẻ từ vựng vào Book ${targetBook}!`, 'sage');
  };

  const downloadSampleJson = () => {
    const sample = SAMPLE_JSON_TEMPLATES[jsonType];
    const blob = new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mau-${jsonType}-band75.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const validateJsonInput = (): { ok: boolean; parsed?: { type: string; items: unknown[] }; message: string } => {
    try {
      const obj = JSON.parse(jsonText) as { type?: string; items?: unknown[] };
      if (!obj || !Array.isArray(obj.items) || obj.items.length === 0) {
        return { ok: false, message: 'JSON phải có dạng { "type": "grammar|dictation|reading", "items": [...] } và không rỗng.' };
      }
      const targetType = obj.type || jsonType;
      if (!['grammar', 'dictation', 'reading'].includes(targetType)) {
        return { ok: false, message: 'Trường "type" phải là "grammar", "dictation" hoặc "reading".' };
      }
      return { ok: true, parsed: { type: targetType, items: obj.items }, message: `Hợp lệ! Sẵn sàng nạp ${obj.items.length} mục (${targetType}).` };
    } catch (err) {
      return { ok: false, message: `Lỗi cú pháp JSON: ${(err as Error).message}` };
    }
  };

  const handleImportJsonContent = async () => {
    const check = validateJsonInput();
    setJsonValidation({ ok: check.ok, message: check.message });
    if (!check.ok || !check.parsed) return;

    const now = new Date().toISOString();
    if (check.parsed.type === 'grammar') {
      const items = (check.parsed.items as Partial<GrammarUnit>[]).map((u, i) => ({
        id: u.id || `gram-custom-${Date.now()}-${i}`,
        trackId: u.trackId || settings.activeTrack,
        stage: u.stage || 2,
        groupId: u.groupId || 'advanced',
        groupName: u.groupName || 'Nội dung mở rộng',
        unitRange: u.unitRange || `Custom ${i + 1}`,
        title: u.title || 'Untitled Unit',
        titleVi: u.titleVi || '',
        summaryVi: u.summaryVi || '',
        formulas: u.formulas || [],
        keyRulesVi: u.keyRulesVi || [],
        commonMistakeVi: u.commonMistakeVi || '',
        exercises: u.exercises || [],
        weakFlag: Boolean(u.weakFlag),
        personalSentences: u.personalSentences || []
      }));
      await db.grammarUnits.bulkPut(items);
    } else if (check.parsed.type === 'dictation') {
      const items = (check.parsed.items as Partial<DictationLesson>[]).map((d, i) => ({
        id: d.id || `dict-json-${Date.now()}-${i}`,
        trackId: d.trackId || settings.activeTrack,
        stage: d.stage || 2,
        level: d.level || 'Band 6.5',
        title: d.title || 'Untitled Dictation',
        topic: d.topic || 'Tự nạp JSON',
        sentences: d.sentences || [],
        createdAt: d.createdAt || now
      }));
      await db.dictationLessons.bulkPut(items);
    } else if (check.parsed.type === 'reading') {
      const items = (check.parsed.items as Partial<ReadingPassage>[]).map((r, i) => ({
        id: r.id || `read-json-${Date.now()}-${i}`,
        trackId: r.trackId || settings.activeTrack,
        stage: r.stage || 3,
        level: r.level || 'Band 7.5',
        title: r.title || 'Untitled Passage',
        topic: r.topic || 'Tự nạp JSON',
        paragraphs: r.paragraphs || [],
        questions: r.questions || [],
        vocabHints: r.vocabHints || {},
        createdAt: r.createdAt || now
      }));
      await db.readingPassages.bulkPut(items);
    }

    setJsonText('');
    showToast(`Đã nạp ${check.parsed.items.length} mục nội dung mới!`, 'sage');
  };

  const handleExportBackup = async () => {
    const payload = await dataService.exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lo-trinh-75-backup-${getLocalDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    updateSettings({ lastBackupAt: payload.exportedAt });
    showToast('Đã xuất tệp sao lưu .json (gửi qua Drive/Zalo để đồng bộ PC ↔ Android)', 'sage');
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as BackupPayload;
      const res = await dataService.importBackup(payload, backupMode);
      const reloaded = dataService.loadSettings();
      updateSettings(reloaded);
      showToast(
        `Đã ${backupMode === 'merge' ? 'gộp thông minh' : 'khôi phục'} ${res.importedCount} bản ghi dữ liệu!`,
        'sage'
      );
    } catch (err) {
      showToast(`Không nhập được bản sao lưu: ${(err as Error).message}`, 'coral');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-muted">Nạp từ vựng Anki/CSV, mở rộng bài Band 7.5+, sao lưu PC ↔ Android và đổi lộ trình</p>
        <h1 className="text-2xl font-bold tracking-tight text-ink mt-0.5">Kho nội dung & Sao lưu</h1>
      </div>

      {/* 1. PC <-> Android Backup & Sync */}
      <section className="card p-5 space-y-4 border-sage-border">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sage" />
              Sao lưu & Đồng bộ PC ↔ Android (.json)
            </h2>
            <p className="text-xs text-muted mt-1">
              Toàn bộ dữ liệu lưu offline trong IndexedDB. Xuất file .json 1 chạm để chuyển tiến độ qua lại giữa PC và điện thoại (tầng Data Service đã tách gọn, sẵn sàng nối Supabase sau này).
            </p>
          </div>
          {settings.lastBackupAt && (
            <span className="text-[11px] font-mono text-muted">
              Sao lưu gần nhất: {settings.lastBackupAt.slice(0, 10)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleExportBackup} className="btn-primary text-xs">
            <Download className="w-4 h-4" />
            Export Backup (.json)
          </button>

          <div className="inline-flex rounded-xl bg-subtle p-1 border border-line text-xs">
            <button
              type="button"
              onClick={() => setBackupMode('merge')}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                backupMode === 'merge' ? 'bg-surface text-sage border border-sage-border' : 'text-muted'
              }`}
            >
              Gộp thông minh
            </button>
            <button
              type="button"
              onClick={() => setBackupMode('replace')}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                backupMode === 'replace' ? 'bg-surface text-coral border border-coral-border' : 'text-muted'
              }`}
            >
              Ghi đè toàn bộ
            </button>
          </div>

          <label className="btn-secondary text-xs cursor-pointer">
            <Upload className="w-4 h-4" />
            Import Backup (.json)
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => handleImportBackup(e.target.files?.[0])}
            />
          </label>
        </div>
      </section>

      {/* 2. Anki / CSV / TSV Vocabulary Importer */}
      <section className="card p-5 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-sage" />
            Anki / CSV / TSV Importer (4000 Essential English Words)
          </h2>
          <p className="text-xs text-muted">
            Chọn file <span className="font-mono">.txt</span> hoặc <span className="font-mono">.csv</span> xuất từ Anki (hoặc dán trực tiếp) rồi ghép cột để nạp nhanh hàng trăm từ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="btn-secondary text-xs cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Chọn file .csv / .txt
            <input
              type="file"
              accept=".csv,.tsv,.txt,text/plain,text/csv"
              className="hidden"
              onChange={(e) => handleCsvFileUpload(e.target.files?.[0])}
            />
          </label>
          <button
            type="button"
            onClick={() =>
              setRawDelimited(
                'word,meaning_vi,ipa,example,unit\nbenefit,lợi ích,/ˈbenɪfɪt/,Daily reading brings a huge benefit to vocabulary.,3\ncertain,chắc chắn,/ˈsɜːtən/,I am certain that steady practice works.,3\nchance,cơ hội,/tʃɑːns/,Take every chance to speak English aloud.,3'
              )
            }
            className="btn-ghost text-xs text-sage"
          >
            Điền dữ liệu mẫu Unit 3 để thử
          </button>
        </div>

        <textarea
          rows={4}
          className="input-field font-mono text-xs"
          placeholder="Dán nội dung CSV/TSV tại đây (VD: word,meaning_vi,ipa,example,unit)..."
          value={rawDelimited}
          onChange={(e) => setRawDelimited(e.target.value)}
        />

        {parsedCsv.rows.length > 0 && (
          <div className="space-y-3 rounded-xl bg-subtle border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Phát hiện {parsedCsv.rows.length} dòng · dấu phân tách{' '}
                <code className="font-mono">{parsedCsv.delimiter === '\t' ? 'TAB' : parsedCsv.delimiter}</code>
              </span>
              <label className="inline-flex items-center gap-1.5 text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasHeader}
                  onChange={(e) => setHasHeader(e.target.checked)}
                  className="accent-[#4E7E63]"
                />
                Dòng đầu là tiêu đề cột
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-muted">Nạp vào Book</span>
                <select
                  className="input-field py-1.5 text-xs"
                  value={targetBook}
                  onChange={(e) => setTargetBook(Number(e.target.value))}
                >
                  <option value={1}>Book 1</option>
                  <option value={2}>Book 2</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-muted">Unit mặc định</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={defaultUnit}
                  onChange={(e) => setDefaultUnit(Number(e.target.value) || 1)}
                  className="input-field py-1.5 text-xs font-mono"
                />
              </label>
              {[
                { label: 'Cột Từ (Front)', val: colWord, set: setColWord, optional: false },
                { label: 'Cột Nghĩa (Back)', val: colMeaning, set: setColMeaning, optional: false },
                { label: 'Cột IPA / Pinyin', val: colIpa, set: setColIpa, optional: true },
                { label: 'Cột Ví dụ', val: colExample, set: setColExample, optional: true },
                { label: 'Cột Tag / Unit', val: colUnit, set: setColUnit, optional: true }
              ].map((m) => (
                <label key={m.label} className="space-y-1">
                  <span className="text-muted">{m.label}</span>
                  <select
                    className="input-field py-1.5 text-xs"
                    value={m.val}
                    onChange={(e) => m.set(Number(e.target.value))}
                  >
                    {m.optional && <option value={-1}>(Bỏ qua)</option>}
                    {Array.from({ length: Math.max(1, maxColumns) }, (_, idx) => (
                      <option key={idx} value={idx}>
                        Cột {idx + 1} ({parsedCsv.rows[0]?.[idx]?.slice(0, 14) || '...'})
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            {/* Preview table */}
            <div className="overflow-x-auto rounded-lg border border-line bg-surface">
              <table className="w-full text-left text-xs">
                <thead className="bg-subtle/80 text-muted">
                  <tr>
                    <th className="py-1.5 px-2.5">Từ</th>
                    <th className="py-1.5 px-2.5">Nghĩa</th>
                    <th className="py-1.5 px-2.5">IPA/Pinyin</th>
                    <th className="py-1.5 px-2.5">Ví dụ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {previewRows.map((r, i) => (
                    <tr key={i}>
                      <td className="py-1.5 px-2.5 font-semibold">{r[colWord] ?? ''}</td>
                      <td className="py-1.5 px-2.5">{r[colMeaning] ?? ''}</td>
                      <td className="py-1.5 px-2.5 font-mono text-muted">{colIpa >= 0 ? r[colIpa] ?? '' : '—'}</td>
                      <td className="py-1.5 px-2.5 text-muted truncate max-w-[200px]">
                        {colExample >= 0 ? r[colExample] ?? '' : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={handleImportVocab} className="btn-primary text-xs">
                <CheckCircle2 className="w-4 h-4" />
                Nạp {hasHeader ? parsedCsv.rows.length - 1 : parsedCsv.rows.length} thẻ vào SRS
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 3. JSON Lesson Importer (Grammar / Dictation / Reading / Band 7.5+) */}
      <section className="card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <FileJson className="w-4 h-4 text-blush" />
              Nạp thêm Unit Ngữ pháp / Bài Nghe / Đọc / Đề Band 7.5+ (JSON)
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Không cần sửa code — tải file JSON mẫu, thêm bài rồi kiểm tra hợp lệ và nạp thẳng vào app.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['grammar', 'dictation', 'reading'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setJsonType(t);
                setJsonValidation(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                jsonType === t
                  ? 'bg-blush-soft border-blush text-blush'
                  : 'bg-subtle border-line text-muted'
              }`}
            >
              {t === 'grammar' ? 'Ngữ pháp' : t === 'dictation' ? 'Dictation' : 'Reading'}
            </button>
          ))}

          <button type="button" onClick={downloadSampleJson} className="btn-secondary text-xs py-1.5">
            <Download className="w-3.5 h-3.5" />
            Tải file JSON mẫu
          </button>
          <button
            type="button"
            onClick={() => {
              setJsonText(JSON.stringify(SAMPLE_JSON_TEMPLATES[jsonType], null, 2));
              setJsonValidation(null);
            }}
            className="btn-ghost text-xs text-sage"
          >
            Dán mẫu vào khung
          </button>
        </div>

        <textarea
          rows={6}
          className="input-field font-mono text-xs"
          placeholder='Dán JSON theo schema mẫu ({ "type": "grammar", "items": [...] })...'
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            setJsonValidation(null);
          }}
        />

        {jsonValidation && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs border ${
              jsonValidation.ok
                ? 'bg-sage-soft border-sage-border text-sage'
                : 'bg-coral-soft border-coral-border text-coral'
            }`}
          >
            {jsonValidation.message}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              const res = validateJsonInput();
              setJsonValidation({ ok: res.ok, message: res.message });
            }}
            className="btn-secondary text-xs"
            disabled={!jsonText.trim()}
          >
            Kiểm tra hợp lệ
          </button>
          <button
            type="button"
            onClick={handleImportJsonContent}
            className="btn-primary text-xs"
            disabled={!jsonText.trim()}
          >
            Nạp nội dung vào app
          </button>
        </div>
      </section>

      {/* 4. Study Preferences & Hidden Multi-language Track Switcher (zh-hsk) */}
      <section className="card p-5 space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-ink">
          <Globe className="w-4 h-4 text-sage" />
          Cài đặt học tập & Mở rộng ngôn ngữ sau này
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="rounded-xl bg-subtle border border-line p-3.5 space-y-1.5">
            <span className="text-xs font-semibold text-ink">Hạn mức từ mới SRS mỗi ngày (K1/K2/Nghỉ)</span>
            <select
              className="input-field py-2 text-xs"
              value={settings.dailyNewLimit}
              onChange={(e) => updateSettings({ dailyNewLimit: Number(e.target.value) })}
            >
              {[10, 15, 20, 25].map((n) => (
                <option key={n} value={n}>
                  {n} từ mới / ngày (Ca K3 vẫn tự khóa về 0)
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-xl bg-subtle border border-line p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">Lộ trình ngôn ngữ (Track Switcher)</span>
              <span className="text-[11px] font-mono text-muted">
                {settings.activeTrack}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTrack('en-ielts')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  settings.activeTrack === 'en-ielts'
                    ? 'bg-sage text-white border-sage'
                    : 'bg-surface border-line text-muted'
                }`}
              >
                Tiếng Anh (A2 → 7.5)
              </button>

              {settings.zhUnlocked ? (
                <button
                  type="button"
                  onClick={() => setActiveTrack('zh-hsk')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    settings.activeTrack === 'zh-hsk'
                      ? 'bg-blush text-white border-blush'
                      : 'bg-surface border-line text-muted'
                  }`}
                >
                  Tiếng Trung (HSK 1→4)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ zhUnlocked: true });
                    showToast('Đã mở khóa khung Tiếng Trung HSK 1→4 (dữ liệu Anh không bị ảnh hưởng)', 'blush');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface border border-line text-muted hover:text-ink"
                >
                  <Lock className="w-3 h-3" />
                  Tiếng Trung HSK 1→4 (Tạm khóa)
                </button>
              )}
            </div>

            {settings.zhUnlocked && (
              <button
                type="button"
                onClick={() => {
                  updateSettings({ zhUnlocked: false, activeTrack: 'en-ielts' });
                  showToast('Đã ẩn lại lộ trình Tiếng Trung để tập trung Tiếng Anh', 'sage');
                }}
                className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink"
              >
                <Unlock className="w-3 h-3" />
                Khóa lại track Tiếng Trung
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
