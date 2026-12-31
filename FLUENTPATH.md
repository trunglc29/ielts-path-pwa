# FLUENTPATH.md — Quick Project Context

## 1. Tổng quan ứng dụng & Tech Stack
- **Ứng dụng:** **FluentPath** — Personal English Learning PWA (`A2 → B1 → 6.5 → IELTS 7.5+`, có cổng ẩn `8.0 Stretch` và track `zh-hsk`), phong cách **Illustrated Botanical Stationery 100% tĩnh** (tiết kiệm pin Android, không sao nhãng), tối ưu PC & Android (`375px–430px`), chạy **Offline-First**.
- **Repo & Live URL:** `trunglc29/ielts-path-pwa` · https://trunglc29.github.io/ielts-path-pwa/
- **Core Stack:** React `18.3`, TypeScript `5.7`, Vite `5.4`, Tailwind CSS `3.4`, `react-router-dom` `6.28` (`HashRouter`), `lucide-react` `0.469`.
- **Lưu trữ & Đồng bộ:** `dexie` `4.0` + `dexie-react-hooks` (IndexedDB `IeltsPathDB_v1`, schema **v6** có `syncMeta` lưu `starterErrorLogSeeded` + tombstone `deletedErrorLogIds`), `localStorage` cho settings cục bộ, đồng bộ ngầm qua **Private GitHub Gist** + ghép nối QR cục bộ (`qrcode`, `jsqr`), tùy chọn phụ `@supabase/supabase-js`.
- **Thuật toán & PWA:** `ts-fsrs` `5.4` (SRS chuẩn Anki), `vite-plugin-pwa` `0.21` (`autoUpdate`, `skipWaiting: true`, `clientsClaim: true`, tự kiểm tra & reload khi có SW mới + badge phiên bản `v1.9`), Web Speech API (TTS/Recognition), MediaRecorder API, **Gemini AI Grader** (`gemini-2.5-flash`, structured JSON schema, multimodal ảnh Task 1 & audio Speaking/IPA).
- **Build & Deploy:** `npm run build` (`tsc && vite build`, `base: './'`) → xuất `./dist` → GitHub Actions (`.github/workflows/deploy.yml`) tự build `npm ci && npm run build` và deploy lên GitHub Pages khi push nhánh `main`.

## 2. Bản đồ thư mục & các file quan trọng nhất
- `vite.config.ts` / `tailwind.config.js` / `.github/workflows/deploy.yml` — Cấu hình `base: './'`, PWA manifest/Workbox, palette CSS-variable RGB và CI/CD GitHub Pages.
- `src/index.css` — Hệ thống **Dual-Skin Switcher** 100% tĩnh (Sáng/Tối lưu riêng + tự động `06h–19h` / `19h–06h & K3`): 6 bảng màu **Thiên Nhiên** (3 Sáng bắt mắt + 3 Tối dịu mắt) & 6 bảng màu **Chiến Binh Phương Đông** (3 Sáng + 3 Tối dịu mắt, chữ kem ấm không chói), phân tách màu chấm bài (Xanh lục bảo `#4F9A74` đúng vs Cam cháy gạch ngang `line-through` sai), **0 `@keyframes`**, **0 `backdrop-filter`**.
- `src/types/models.ts` — Toàn bộ TypeScript interfaces (SRS, Shift, LevelGate, RPG, Question-Type Diagnostics, Highlights, BackupPayload v5).
- `src/db/database.ts` — Dexie `IeltsPathDB_v1` với migration không mất dữ liệu từ `version(1)` → `version(5)`.
- `src/services/dataService.ts` — Seed khởi tạo, rollover ngày mới, chuẩn hóa nội dung 1 lần, Export/Import JSON & Smart Merge theo timestamp (`updatedAt`/`lastReviewedAt`).
- `src/services/gistSync.ts` / `src/services/supabaseSync.ts` / `src/services/geminiGrader.ts` — Đồng bộ Private GitHub Gist (`fluentpath-sync.json`, tương thích ngược `english-app-sync.json`), Supabase tùy chọn, và **Gemini AI Grader** (`systemInstruction` + `responseSchema`, tự đổi chuẩn chấm theo `LevelGate` Stage 1 vs 2–3, tự đính kèm 3–5 lỗi hay lặp từ `Active Error Log`, hỗ trợ ảnh biểu đồ Task 1 & audio thật Speaking/IPA).
- `src/context/AppContext.tsx` — State toàn cục (shift, FSRS stats, LevelGate, RPG Dynamic Mastery, Focus Timer auto-chain, Zen Mode, 6 theme cục bộ, Dexie hooks tự đồng bộ Gist debounce 4s).
- `src/utils/shiftEngine.ts` — Logic lịch xoay ca `K1/K2/K3/OFF`, xử lý mốc `00:00–07:30`, chế độ `Fast-Track` / `Standard`, Streak & giờ học tích lũy.
- `src/utils/fsrsEngine.ts` — Bộ máy `ts-fsrs` (`desiredRetention = 0.92`, preview 4 nút, Leech, deck maturity, 7-day forecast).
- `src/utils/levelGate.ts` — Bộ khóa theo cấp độ Stage 1 / Stage 2 / Stage 3 / `8.0 Stretch` và `1 Test = 1 Deep Review`.
- `src/utils/rpgEngine.ts` — Cấp độ Dao động (`Active Level` / `Peak Level`), Memory Shield HP, Inactivity Decay, hồi Lv `1.5x`, 5 chỉ số RPG (`VOC/GRM/EAR/OUT/ACC`).
- `src/utils/questionDiagnostics.ts` — 7 dạng Reading + 5 dạng Listening IELTS, tính độ chính xác & xếp hạng Top 3 dạng yếu nhất.
- `src/utils/botanicalThemes.ts` / `src/utils/aiPrompts.ts` / `src/utils/diff.ts` / `src/utils/tts.ts` — 6 chủ đề tĩnh + auto theo ca, trình tạo AI Prompt (Stage 1 natural vs Stage 2–3 Strict Examiner), chấm Strict Dictation, TTS.
- `src/data/seed*.ts` — 7 file dữ liệu chuẩn hóa 100% chủ đề Giao tiếp đời sống & IELTS (Vocab, Grammar, Practice, Errors/Links, Intensive IPA/Idea Bank, LevelGate, Quest Map).
- `src/pages/TodayPage.tsx` / `QuestMapPage.tsx` / `VocabPage.tsx` / `GrammarPage.tsx` / `PracticePage.tsx` / `ErrorLogPage.tsx` / `ProgressPage.tsx` / `LibraryPage.tsx` — 8 màn hình chính.
- `src/components/Layout.tsx` — Sidebar PC, Bottom Nav Android (1 tay), thanh tiến độ Zen Mode, không dùng blur.
- `src/components/BotanicalIllustrations.tsx` / `WarriorIllustrations.tsx` / `QuestMapScenery.tsx` / `CozyArt.tsx` — Toàn bộ SVG tĩnh cho cả 2 thế giới (`Botanical` & `Crimson Vanguard`): 4 Banner theo ca, 12 loài cây ↔ 12 Huy hiệu/Vũ khí Phòng Quân Công, Con dấu Hộ chiếu ↔ Dấu sáp đỏ niêm phong, Avatar 4 bậc, Radar & Level Trend Chart.
- `src/components/HighlightableTextBlock.tsx` / `QuestionTypeDiagnostics.tsx` / `GistSyncPanel.tsx` / `PronunciationLab.tsx` / `IdeaBankPanel.tsx` / `WarmupModal.tsx` / `RecoveryPolishModal.tsx` — Các module tương tác chuyên biệt.

## 3. Danh sách tính năng đang hoạt động ổn định
- **Lịch đi ca thông minh (`K1/K2/K3/Nghỉ`) + 2 cường độ (`Fast-Track` / `Standard`):** Tự rollover ngày mới, xử lý `00:00–07:30`, banner nhắc ca ngày mai, **Campfire Mode ca K3** (khóa từ mới về `0`, tùy chọn `+5` khi khỏe, hoàn thành 2 bước nhẹ bật Khiên chống tụt cấp), Focus Timer vòng tròn tự nối chặng & **Zen Focus Mode**.
- **Dynamic Mastery RPG & Quest Map (`/#/map`):** `Active Level` dao động kèm mũi tên tuần & `Peak Level`, Memory Shield HP, ải **Rỉ sét (Rusty)** khi gián đoạn `≥2 ngày`, nút 1 chạm **Đánh bóng kiến thức (hồi Lv 1.5x)**, 3 Chương bản đồ ải + Cổng ẩn `zh-hsk`, biểu đồ 7d/30d & Radar 5 chỉ số.
- **LevelGate & 4-Step Loop (`Làm → Chữa → Học → Lặp lại`):** Stage 1 mở sẵn, Stage 2–3 & `8.0 Stretch` khóa theo điều kiện thực tế (có Override thủ công giấu trong Library/Settings), lan can 80/20 tối đa 4 nguồn Active ở Stage 1.
- **SRS `ts-fsrs`:** `desiredRetention` tùy chỉnh (mặc định `0.92`), Hardcore Recall bắt gõ Cloze, lật thẻ tức thì, Undo (`Ctrl+Z`), Bury, Suspend (`@`), Leech tự đẩy Error Log, Heatmap & dự báo 7 ngày.
- **Grammar Mastery Gate:** Test chẩn đoán đầu vào, 4 nhóm *English Grammar in Use*, làm 100% (hoặc 50%), vòng **Error Re-drill** bắt buộc đúng 100%, viết đoạn ngắn có tô sáng cấu trúc.
- **4-Skill Practice & 4 công cụ Study4/YouPass:** Strict Dictation, 44 âm IPA + 6 nhóm lỗi phát âm Việt + ghi âm đối chiếu, Speaking Pressure Mode (30–45s / Part 2 `1p prep → mờ note → 2p nói` + WPM), Reading + **Highlight 2 màu (Vàng bơ / Hồng blush) & Ghi chú inline** (dùng cả trong Dictation transcript), **Mini-Passage 20p / Full 60p & Single-Section 10p / Full 30p Timer**, **Writing Guided 4 Steps** kéo trực tiếp Idea Bank + Task 1 Visual Lab + Safe→Stretch + AI Examiner Prompt, **Bảng Bắt bệnh 12 dạng câu hỏi IELTS (Top 3 điểm yếu)**.
- **Vườn 12 loài cây & Hộ chiếu Con dấu:** Trồng 12 loài cây SVG tĩnh theo tuần + 8 con dấu bưu điện vintage (`7/14/30/60d`, Boss, Stage 2–3).
- **Đồng bộ PC ↔ Android & Importer:** Private GitHub Gist Sync (debounce 4s, Smart Merge) + ghép nối 1 chạm bằng mã QR tạo/quét cục bộ, Export/Import `.json`, CSV/TSV Anki & JSON Importer.

## 4. Các quy tắc bắt buộc KHÔNG ĐƯỢC PHÁ VỠ
- **100% Tĩnh, Không Blur, Không Tông Đen Gắt:** Tuyệt đối **KHÔNG** thêm `@keyframes` nền, **KHÔNG** dùng `backdrop-filter` / `backdrop-blur-*`, và **KHÔNG** để SVG hoặc theme tối rơi về màu đen `#000` (luôn dùng 6 palette giấy dịu + tương phản chữ `≥ 4.5:1`).
- **Tách bạch lịch ca và nội dung học:** `K1/K2/K3/OFF` chỉ điều chỉnh lịch & cường độ học; **KHÔNG** đưa từ vựng/ví dụ đi ca hay nhà máy vào `src/data/*.ts` (100% chủ đề Giao tiếp đời sống & IELTS).
- **An toàn Ca đêm K3:** Ở mọi Stage, ca K3 mặc định khóa từ mới về `0` (chỉ mở tối đa `+5` khi bật tay "Hôm nay khỏe") và chỉ giữ nhiệm vụ nhẹ để bảo vệ Streak/HP.
- **Dexie Migration không mất dữ liệu:** Khi thêm bảng/index mới trong `src/db/database.ts`, luôn tạo `.version(N+1).stores(...)` mới giữ nguyên toàn bộ khai báo bảng cũ — không sửa đè version cũ.
- **Tương thích ngược Backup/Restore JSON & Bảo mật Gist:**
  - `dataService.importBackup` phải chấp nhận cả `app: 'ielts-path-pwa'` lẫn `'fluentpath-pwa'` và chịu được các trường mới dạng optional (`questionTypeStats?`, `readingHighlights?`, `rpgState?`...).
  - `sanitizeSettingsForExport` luôn loại bỏ `gistToken`, `supabaseAnonKey`, `geminiApiKey`, `geminiModel` và cài đặt cục bộ theo thiết bị (`skinMode`, `botanicalTheme`, `warriorTheme`, `motionEnabled`, `atmosphereMode`, `autoEcoBelow20`); **KHÔNG** đưa `audioAssets`/`visualAssets` nhị phân lên Gist; **KHÔNG** ghi cứng token/API key vào mã nguồn (chỉ ghép nối Gemini Key qua QR cục bộ khi người dùng tự tích chọn checkbox opt-in).
- **Đa ngôn ngữ (`EN / VI`):** Nút chuyển ngôn ngữ chỉ đổi UI (nhãn, nút, menu); **luôn giữ nguyên tiếng Việt** cho nghĩa từ vựng, giải thích ngữ pháp/đáp án, khẩu hình IPA và ghi chú lỗi sai.
- **Chuẩn GitHub Pages:** Giữ `HashRouter` và đường dẫn tương đối (`base: './'`, `./icons/...`) để reload trang con không bị 404.

## 5. Lưu ý build trên GitHub Actions & lỗi đã từng gặp / cách xử lý
- **Lỗi SVG rơi về màu đen `#000` (ĐÃ XỬ LÝ):** Tailwind CSS v3 chỉ hỗ trợ thang opacity bội số của 5 (`/10`, `/15`, `/20`, `/25`...). Dùng `fill-sage/18`, `fill-sage/22`, `fill-sage/32` sẽ không sinh CSS khiến trình duyệt tô đen mặc định và nhấn chìm chữ. **Quy tắc:** Trong SVG luôn viết class màu chuẩn (`fill-sage`) kết hợp thuộc tính SVG `fillOpacity="0.18"` / `strokeOpacity="0.45"`, và đặt scrim `bg-gradient-to-r from-surface via-surface/95 to-transparent` sau chữ trên banner.
- **Strict TypeScript (`noUnusedLocals`) khi chạy `npm run build`:** GitHub Actions chạy `tsc && vite build`; mọi biến/import/helper thừa sau khi refactor sẽ làm fail build. Luôn chạy `npm run build` xác nhận 0 lỗi TS trước khi push.
- **Môi trường Windows cục bộ:** Node.js nằm tại `C:\Users\ADMIN\AppData\Local\Programs\nodejs` (dùng `npm.cmd` trong PowerShell 5.1 vì execution policy chặn `npm.ps1`, nối lệnh bằng `;` thay vì `&&`). Không có `git` CLI cục bộ; triển khai qua `gh` CLI (Git Data API: `trees` → `commits` → `PATCH refs/heads/main`, giữ nguyên blob SHA của 2 icon PNG trong `public/icons/`).
- **Cảnh báo GitHub Actions không lỗi:** Runner báo deprecation Node 20 trên `actions/checkout@v4`, `setup-node@v4`, `upload-pages-artifact@v3` (tự chạy trên Node 24) và Vite chunk warning `> 500 kB` (bundle single-chunk ~1.26 MB / ~378 KB gzip) — cả hai không làm fail deploy.
- **Cache PWA trên Android sau deploy:** Do Workbox precache `dist/sw.js`, sau khi deploy bản mới cần tải lại trang hoặc đóng mở lại app 1–2 lần để Service Worker kích hoạt bản mới.
