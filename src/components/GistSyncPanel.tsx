import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {
  Camera,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Unlink,
  WifiOff,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  GIST_SYNC_FILENAME,
  GITHUB_GIST_TOKEN_URL,
  parsePairingPayload,
  serializePairingPayload
} from '../services/gistSync';

export const GistSyncPanel: React.FC = () => {
  const {
    settings,
    t,
    syncStatus,
    syncError,
    lastSyncSizeKb,
    updateSettings,
    syncGistNow,
    connectGistSync,
    disconnectGistSync,
    showToast
  } = useApp();

  const isConnected = Boolean(settings.gistToken?.trim() && settings.gistId?.trim());

  const [tokenInput, setTokenInput] = useState(settings.gistToken ?? '');
  const [showToken, setShowToken] = useState(false);
  const [busy, setBusy] = useState(false);

  // Local QR display (PC -> Android)
  const [qrOpen, setQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [includeGeminiInQr, setIncludeGeminiInQr] = useState(false);

  const hasLocalGeminiKey = Boolean(settings.geminiApiKey?.trim());

  // Local QR camera scanner (Android <- PC) + fallback paste box
  const [scannerOpen, setScannerOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const scannedLockRef = useRef(false);

  useEffect(() => {
    if (settings.gistToken) setTokenInput(settings.gistToken);
  }, [settings.gistToken]);

  // Generate QR completely offline inside browser (never sends token to any external API)
  useEffect(() => {
    if (!qrOpen || !settings.gistToken?.trim() || !settings.gistId?.trim()) {
      setQrDataUrl(null);
      return;
    }
    const attachGemini = includeGeminiInQr && Boolean(settings.geminiApiKey?.trim());
    const payloadStr = serializePairingPayload({
      token: settings.gistToken,
      gistId: settings.gistId,
      ...(attachGemini
        ? {
            geminiApiKey: settings.geminiApiKey,
            geminiModel: settings.geminiModel || undefined
          }
        : {})
    });
    QRCode.toDataURL(payloadStr, {
      width: 260,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#28302B',
        light: '#FFFFFF'
      }
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(null));
  }, [qrOpen, includeGeminiInQr, settings.gistToken, settings.gistId, settings.geminiApiKey, settings.geminiModel]);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleApplyPairing = async (raw: string, source: 'qr' | 'paste') => {
    const parsed = parsePairingPayload(raw);
    if (!parsed) {
      showToast(
        t(
          'Mã ghép nối không hợp lệ (cần đúng định dạng JSON { token, gistId } từ PC).',
          'Invalid pairing code — expected { token, gistId } JSON from PC.'
        ),
        'coral'
      );
      return;
    }

    stopCamera();
    setScannerOpen(false);
    setPasteOpen(false);
    setPasteText('');
    setTokenInput(parsed.token);
    setBusy(true);
    try {
      const res = await connectGistSync(parsed.token, parsed.gistId || undefined);
      if (parsed.geminiApiKey) {
        updateSettings({
          geminiApiKey: parsed.geminiApiKey,
          ...(parsed.geminiModel ? { geminiModel: parsed.geminiModel } : {})
        });
      }
      const geminiSuffixVi = parsed.geminiApiKey ? ' + đã ghép nối Gemini API Key!' : '';
      const geminiSuffixEn = parsed.geminiApiKey ? ' + Gemini API Key paired!' : '';
      showToast(
        source === 'qr'
          ? t(
              `Quét QR thành công! Đã ghép nối & tải tiến độ về máy (${res.payloadSizeKb} KB)${geminiSuffixVi}`,
              `QR paired! Synced progress (${res.payloadSizeKb} KB)${geminiSuffixEn}`
            )
          : t(
              `Ghép nối thành công! Đã đồng bộ dữ liệu (${res.payloadSizeKb} KB)${geminiSuffixVi}`,
              `Paired & synced (${res.payloadSizeKb} KB)${geminiSuffixEn}`
            ),
        'sage'
      );
    } catch (err) {
      showToast((err as Error).message, 'coral');
    } finally {
      setBusy(false);
    }
  };

  const startScanner = async () => {
    setCameraError(null);
    scannedLockRef.current = false;
    setScannerOpen(true);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        t(
          'Trình duyệt không hỗ trợ mở camera (cần HTTPS). Bạn hãy dùng ô dán mã dự phòng bên dưới nhé.',
          'Camera API unavailable (requires HTTPS). Please use the fallback paste box below.'
        )
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      video.setAttribute('playsinline', 'true');
      await video.play();

      const scanFrame = () => {
        if (scannedLockRef.current) return;
        const vid = videoRef.current;
        const canvas = canvasRef.current;
        if (vid && canvas && vid.readyState === vid.HAVE_ENOUGH_DATA) {
          canvas.width = vid.videoWidth;
          canvas.height = vid.videoHeight;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height, {
              inversionAttempts: 'dontInvert'
            });
            if (code?.data) {
              scannedLockRef.current = true;
              handleApplyPairing(code.data, 'qr');
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      setCameraError(
        t(
          'Không truy cập được camera. Hãy cấp quyền Camera cho Chrome hoặc dùng ô dán mã dự phòng bên dưới.',
          'Camera permission denied. Allow Camera access or use the fallback paste box below.'
        )
      );
    }
  };

  const handleConnectManualToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    setBusy(true);
    try {
      const res = await connectGistSync(tokenInput.trim(), settings.gistId);
      showToast(
        res.createdNewGist
          ? t(
              `Đã tạo Secret Gist mới (${GIST_SYNC_FILENAME}) & đồng bộ xong! Bấm "Hiện mã QR" để quét trên Android.`,
              `Created Private Gist (${GIST_SYNC_FILENAME}) & synced! Tap "Show QR" to pair Android.`
            )
          : t(
              `Đã kết nối Secret Gist sẵn có & gộp thông minh (${res.payloadSizeKb} KB)!`,
              `Connected existing Private Gist & smart-merged (${res.payloadSizeKb} KB)!`
            ),
        'sage'
      );
    } catch (err) {
      showToast((err as Error).message, 'coral');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyPairingString = async () => {
    if (!settings.gistToken || !settings.gistId) return;
    const attachGemini = includeGeminiInQr && Boolean(settings.geminiApiKey?.trim());
    const text = serializePairingPayload({
      token: settings.gistToken,
      gistId: settings.gistId,
      ...(attachGemini
        ? {
            geminiApiKey: settings.geminiApiKey,
            geminiModel: settings.geminiModel || undefined
          }
        : {})
    });
    try {
      await navigator.clipboard.writeText(text);
      showToast(
        attachGemini
          ? t('Đã copy chuỗi ghép nối (có kèm Gemini Key — chỉ dán trên máy của bạn).', 'Copied pairing JSON (including Gemini Key)!')
          : t('Đã copy chuỗi ghép nối dự phòng (chỉ dán lên thiết bị của bạn).', 'Copied fallback pairing string!'),
        'blush'
      );
    } catch {
      showToast(t('Trình duyệt chặn copy — hãy dùng mã QR hoặc tự chọn sao chép.', 'Clipboard blocked.'), 'coral');
    }
  };

  const statusMeta =
    syncStatus === 'syncing'
      ? { dot: 'bg-butter animate-pulse', text: t('Đang đồng bộ...', 'Syncing...'), cls: 'bg-butter-soft border-butter-border text-butter-deep dark:text-butter' }
      : syncStatus === 'synced'
        ? { dot: 'bg-sage', text: t('Đã đồng bộ', 'Synced'), cls: 'bg-sage-soft border-sage-border text-sage' }
        : syncStatus === 'offline'
          ? { dot: 'bg-coral', text: t('Ngoại tuyến (Offline)', 'Offline'), cls: 'bg-coral-soft border-coral-border text-coral' }
          : syncStatus === 'error'
            ? { dot: 'bg-coral', text: t('Cần kiểm tra kết nối', 'Sync Error'), cls: 'bg-coral-soft border-coral-border text-coral' }
            : { dot: 'bg-muted/60', text: isConnected ? t('Sẵn sàng đồng bộ', 'Ready') : t('Chưa ghép nối', 'Not paired'), cls: 'bg-subtle border-line text-muted' };

  return (
    <section className="card p-5 space-y-4 border-sage-border">
      {/* Header & Compact Live Status Dot */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-ink flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sage" />
            {t('Đồng bộ nhanh PC ↔ Android (Private GitHub Gist + QR)', 'Quick Sync PC ↔ Android (Private GitHub Gist + QR)')}
          </h2>
          <p className="text-xs text-muted mt-0.5 leading-relaxed">
            {t(
              'Offline-First: IndexedDB luôn lưu toàn bộ bài học khi mất mạng; khi có mạng tự đồng bộ ngầm sau 4 giây (Smart Merge theo updatedAt). Không tải file audio/ảnh nặng lên Gist.',
              'Offline-First: IndexedDB stores everything locally; auto-syncs lightweight JSON (excluding heavy audio/images) 4s after changes via Smart Merge.'
            )}
          </p>
        </div>

        <span className={`inline-flex items-center gap-1.5 text-[11px] font-display font-bold px-3 py-1 rounded-full border shrink-0 ${statusMeta.cls}`}>
          <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
          {statusMeta.text}
        </span>
      </div>

      {syncError && (
        <div className="rounded-2xl bg-coral-soft border border-coral-border px-3.5 py-2 text-xs text-coral flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{syncError}</span>
        </div>
      )}

      {/* Primary Action Strip: Quick Scan QR on Android OR Quick Create Token on PC */}
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={GITHUB_GIST_TOKEN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary text-xs py-2 border-sage-border text-sage"
        >
          <KeyRound className="w-3.5 h-3.5" />
          {t('Tạo GitHub Token (chỉ quyền gist)', 'Create GitHub Token (gist scope)')}
          <ExternalLink className="w-3 h-3" />
        </a>

        <button
          type="button"
          onClick={scannerOpen ? () => { stopCamera(); setScannerOpen(false); } : startScanner}
          className="btn-primary bg-blush border-b-blush-deep text-white text-xs py-2"
        >
          <Camera className="w-3.5 h-3.5" />
          {scannerOpen ? t('Đóng Camera quét QR', 'Close QR Scanner') : t('Quét mã QR từ PC', 'Scan QR from PC')}
        </button>

        <button
          type="button"
          onClick={() => setPasteOpen((v) => !v)}
          className="btn-secondary text-xs py-2"
        >
          <ClipboardPaste className="w-3.5 h-3.5" />
          {t('Dán mã ghép nối (không cần camera)', 'Paste Pairing Code')}
        </button>
      </div>

      {/* Live Local Camera QR Scanner (Android Chrome HTTPS / Webcam) */}
      {scannerOpen && (
        <div className="rounded-2xl bg-subtle border border-blush-border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-display font-bold text-blush flex items-center gap-1.5">
              <Camera className="w-4 h-4" />
              {t('Đưa camera vào mã QR đang mở trên PC (xử lý 100% cục bộ)', 'Point camera at QR shown on PC (100% local)')}
            </span>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setScannerOpen(false);
              }}
              className="p-1 rounded-lg text-muted hover:text-ink"
              aria-label="Close scanner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {cameraError ? (
            <div className="rounded-xl bg-coral-soft border border-coral-border p-3 text-xs text-coral">
              {cameraError}
            </div>
          ) : (
            <div className="relative mx-auto max-w-[300px] aspect-square rounded-2xl overflow-hidden bg-subtle border-2 border-blush">
              <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
              <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-white/80" />
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      {/* Fallback Pairing Code Paste Box (no camera required) */}
      {pasteOpen && (
        <div className="rounded-2xl bg-subtle border border-line p-3.5 space-y-2.5">
          <div className="text-xs font-bold text-ink">
            {t('Dán chuỗi ghép nối dự phòng từ PC ({ "token": "...", "gistId": "..." })', 'Paste fallback pairing JSON from PC')}
          </div>
          <textarea
            rows={2}
            className="input-field font-mono text-xs"
            placeholder='{"token":"ghp_...","gistId":"..."}'
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPasteOpen(false)} className="btn-secondary text-xs py-1.5">
              {t('Hủy', 'Cancel')}
            </button>
            <button
              type="button"
              disabled={busy || !pasteText.trim()}
              onClick={() => handleApplyPairing(pasteText, 'paste')}
              className="btn-primary text-xs py-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t('Áp dụng & Tải dữ liệu', 'Apply & Sync')}
            </button>
          </div>
        </div>
      )}

      {/* Token Input Form (PC Setup) */}
      <form onSubmit={handleConnectManualToken} className="rounded-2xl bg-subtle/80 border border-line p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-ink flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-sage" />
            GitHub Personal Access Token{' '}
            <span className="font-normal text-muted">
              {t('(chỉ lưu trong localStorage thiết bị này)', '(stored only in this device localStorage)')}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setShowToken((v) => !v)}
            className="text-muted hover:text-ink inline-flex items-center gap-1 text-[11px]"
          >
            {showToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showToken ? t('Ẩn', 'Hide') : t('Hiện', 'Show')}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type={showToken ? 'text' : 'password'}
            className="input-field py-2 text-xs font-mono flex-1"
            placeholder={t('Dán GitHub Token (ghp_... hoặc github_pat_...)', 'Paste GitHub Token (ghp_... or github_pat_...)')}
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="submit"
            disabled={busy || !tokenInput.trim()}
            className="btn-primary text-xs py-2 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            {isConnected ? t('Cập nhật & Đồng bộ', 'Update & Sync') : t('Kết nối Secret Gist', 'Connect Private Gist')}
          </button>
        </div>
      </form>

      {/* Connected Controls: Sync Now + Auto-Sync Toggle + Local QR Pairing Display */}
      {isConnected && (
        <div className="rounded-2xl bg-sage-soft/45 border border-sage-border p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="space-y-0.5">
              <div className="font-bold text-sage flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {t('Đã nối Private Gist:', 'Connected Private Gist:')}{' '}
                <code className="font-mono text-[11px] bg-surface px-1.5 py-0.5 rounded-lg border border-sage-border text-ink">
                  {GIST_SYNC_FILENAME}
                </code>
              </div>
              <div className="text-[11px] text-muted font-mono">
                ID: {settings.gistId?.slice(0, 10)}…
                {settings.lastGistSyncAt &&
                  ` · ${t('Lần cuối', 'Last sync')}: ${new Date(settings.lastGistSyncAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} (${settings.lastGistSyncAt.slice(0, 10)})`}
                {lastSyncSizeKb ? ` · ${lastSyncSizeKb} KB` : ''}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={settings.gistAutoSync !== false}
                onChange={(e) => updateSettings({ gistAutoSync: e.target.checked })}
                className="accent-[#4E7E63] w-4 h-4"
              />
              {t('Tự đồng bộ ngầm (4s)', 'Auto-sync (4s)')}
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={syncStatus === 'syncing'}
              onClick={() => syncGistNow()}
              className="btn-primary text-xs py-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              {t('Đồng bộ ngay', 'Sync Now')}
            </button>

            <button
              type="button"
              onClick={() => setQrOpen((v) => !v)}
              className="btn-secondary text-xs py-2 border-blush-border text-blush bg-surface"
            >
              <QrCode className="w-3.5 h-3.5" />
              {qrOpen ? t('Ẩn mã QR', 'Hide QR Code') : t('Hiện mã QR ghép nối điện thoại', 'Show Phone Pairing QR')}
            </button>

            <button
              type="button"
              onClick={disconnectGistSync}
              className="ml-auto text-xs text-muted hover:text-coral inline-flex items-center gap-1 px-2 py-1"
            >
              <Unlink className="w-3.5 h-3.5" />
              {t('Ngắt kết nối', 'Disconnect')}
            </button>
          </div>

          {/* Local Browser-Rendered QR Code Card */}
          {qrOpen && qrDataUrl && (
            <div className="rounded-2xl bg-surface border border-blush-border p-4 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={qrDataUrl}
                alt="FluentPath Pairing QR Code"
                className="w-48 h-48 rounded-2xl border border-line bg-white p-1.5 shrink-0"
              />
              <div className="space-y-2 text-xs text-center sm:text-left">
                <div className="font-display font-extrabold text-sm text-ink">
                  {t('Quét mã này bằng điện thoại Android', 'Scan with your Android phone')}
                </div>
                <p className="text-muted leading-relaxed">
                  {t(
                    'Mở FluentPath trên điện thoại → vào Kho nội dung & Sao lưu → bấm "Quét mã QR từ PC". Điện thoại sẽ tự lưu Token + Gist ID và đồng bộ toàn bộ tiến độ ngay lập tức.',
                    'Open FluentPath on Android → Library & Backup → tap "Scan QR from PC". Your phone will automatically pair and pull all progress.'
                  )}
                </p>
                <label
                  className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl border cursor-pointer select-none ${
                    hasLocalGeminiKey
                      ? includeGeminiInQr
                        ? 'bg-sage-soft border-sage-border text-sage'
                        : 'bg-subtle border-line text-ink'
                      : 'bg-subtle/60 border-line text-muted opacity-70 cursor-not-allowed'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={!hasLocalGeminiKey}
                    checked={hasLocalGeminiKey && includeGeminiInQr}
                    onChange={(e) => setIncludeGeminiInQr(e.target.checked)}
                    className="accent-[#4E7E63] w-4 h-4"
                  />
                  <span>
                    {t('Kèm Gemini Key vào mã QR ghép nối', 'Include Gemini Key in pairing QR')}
                    {!hasLocalGeminiKey && (
                      <span className="font-normal text-[11px] text-muted ml-1">
                        {t('(chưa cài Key bên dưới)', '(no Key set below)')}
                      </span>
                    )}
                  </span>
                </label>

                <p className="text-[11px] text-coral font-medium">
                  🔒 {t('Mã QR tạo 100% cục bộ trên trình duyệt (không gửi qua server ngoài). Không chia sẻ mã này cho người khác.', 'Generated 100% locally in-browser. Keep this QR private.')}
                </p>
                <button type="button" onClick={handleCopyPairingString} className="btn-secondary text-xs py-1.5">
                  <Copy className="w-3.5 h-3.5" />
                  {t('Copy chuỗi ghép nối dự phòng', 'Copy fallback pairing JSON')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
