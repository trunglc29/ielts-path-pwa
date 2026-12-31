# FLUENTPATH.md — Quick Project Context (v2.1)

## 1. Tổng quan ứng dụng & Tech Stack
- **Ứng dụng:** **FluentPath** — Personal English Learning PWA (`A2 → B1 → 6.5 → IELTS 7.5+`, trần mở rộng **Lv. 999 / IELTS 9.0** và track `zh-hsk`), hỗ trợ **Giao diện 3 Thế Giới (Tri-Skin Switcher)** 100% tĩnh giữa **🌿 Thiên Nhiên Sổ Tay (`Botanical`)**, **⚔️ Chiến Binh Phương Đông (`Warrior`)** và **☯️ Tu Tiên RTOC (`Cultivation`)** cùng **Hệ thống 6 Đồng Minh dùng chung**, tối ưu **PC Bento 2 cột (`max-w-6xl`)** & **Android 1 tay (`375px–430px`)**, chạy **Offline-First**.
- **Repo & Live URL:** `trunglc29/ielts-path-pwa` · https://trunglc29.github.io/ielts-path-pwa/
- **Core Stack:** React `18.3`, TypeScript `5.7`, Vite `5.4`, Tailwind CSS `3.4`, `react-router-dom` `6.28` (`HashRouter`), `lucide-react` `0.469`.
- **Lưu trữ & Đồng bộ:** `dexie` `4.0` + `dexie-react-hooks` (IndexedDB `IeltsPathDB_v1`, schema **v6** có `syncMeta` lưu `starterErrorLogSeeded` + tombstone `deletedErrorLogIds`, và `rpgState` lưu kèm `unlockedAllyIds`/`activeAllyId`), `localStorage` cho settings cục bộ theo máy, đồng bộ ngầm qua **Private GitHub Gist** + ghép nối **QR cục bộ** (`qrcode`, `jsqr`), tùy chọn phụ `@supabase/supabase-js`.
- **Thuật toán, AI & PWA:** `ts-fsrs` `5.4` (SRS chuẩn Anki), **Gemini AI Grader** (`gemini-3.5-flash-lite` mặc định + preset `gemini-3.6-flash` / `gemini-3.8-flash`, tự migrate `gemini-2.5-*`, REST API trực tiếp, structured JSON `responseSchema`, đa phương thức ảnh Task 1 & audio Speaking/IPA), `vite-plugin-pwa` `0.21` (`autoUpdate`, `skipWaiting: true`, `clientsClaim: true`, tự kiểm tra cập nhật & hiển thị badge phiên bản `v2.1.1`), Web Speech API (TTS/Recognition), MediaRecorder API.
- **Build & Deploy:** `npm run build` (`tsc && vite build`, `base: './'`) → xuất `./dist` → GitHub Actions (`.github/workflows/deploy.yml`) tự build `npm ci && npm run build` và deploy lên GitHub Pages khi push nhánh `main`.

## 2. Bản đồ thư mục & các file quan trọng nhất
- `vite.config.ts` / `tailwind.config.js` / `.github/workflows/deploy.yml` — Cấu hình `base: './'`, PWA Workbox `autoUpdate`, palette CSS-variable RGB và CI/CD GitHub Pages.
- `src/index.css` — Hệ thống **Tri-Skin Switcher đồng bộ ShiftHealth (TUYỆT ĐỐI KHÔNG XANH DƯƠNG / XANH BIỂN / CYAN / ĐEN TUYỀN)**:
  - **6 tổ hợp chuẩn:** *Khu Vườn Ban Mai* (`#F4F7F0` / `#2E7D52`) & *Rừng Rêu Đêm* (`#182920` / `#72C496`), *Sa Trường Bình Minh* (`#FAF3EF` / `#B71C1C`) & *Đêm Huyết Chiến* (`#241416` / `#E04844`), *Thanh Vân Ngọc Giản* (`#F5F2E9` / `#2C7A5B`) & *Tử Khí Tu Di* (`#231A29` / `#D6A85C`), kèm các biến thể phụ ấm/ngọc/mận/gỗ trong Settings.
  - **Màu chấm bài tách riêng:** Đúng `#2E8B57` (Sáng) / `#5EC28E` (Tối); Sai `#D95F02` (Sáng) / `#FF8A50` (Tối) + gạch ngang `line-through`. **0 `@keyframes`**, **0 `backdrop-filter`**.
- `src/components/LayeredLandscapeBanner.tsx` — Cảnh quan **5 lớp chiều sâu** (Trời & ánh sáng → Đồi/núi xa → Nền đất gần có hoa dại / cổ kiếm cắm nghiêng / mây Tu Di → Chủ thể tiến hóa 9 bậc Nature/Warrior & 17 cảnh giới RTOC → Lớp 5 hạt chuyển động tùy chọn qua `motionEnabled` với **Auto-Zen Freeze** tự đóng băng khi vào học), cộng `CardCornerWatermark` và phản ứng tỏa sáng khi hoàn thành mục tiêu ngày.
- `src/types/models.ts` — Toàn bộ TypeScript interfaces (`AppSettings` gồm Sáng/Tối riêng 2 skin & `geminiApiKey`/`geminiModel` cục bộ, SRS, Shift, LevelGate, RPG Lv. 999, Question-Type Diagnostics, Highlights, `SyncMetaRecord`, `BackupPayload`).
- `src/db/database.ts` — Dexie `IeltsPathDB_v1` với migration không mất dữ liệu từ `version(1)` → **`version(6)`** (`syncMeta`).
- `src/services/dataService.ts` — Seed khởi tạo (chỉ seed Error Log mẫu 1 lần duy nhất dựa vào `starterErrorLogSeeded`), xóa vĩnh viễn kèm tombstone (`deleteErrorLogWithTombstone` → `deletedErrorLogIds`), rollover ngày mới, Export/Import JSON & Smart Merge (hợp nhất `deletedErrorLogIds` trước rồi lọc bỏ vĩnh viễn, bảo toàn settings cục bộ & API key).
- `src/services/gistSync.ts` / `src/services/supabaseSync.ts` — Đồng bộ Private GitHub Gist (`fluentpath-sync.json`, tương thích ngược `english-app-sync.json`), hỗ trợ chuỗi ghép nối QR (có tùy chọn opt-in đính kèm `geminiApiKey`/`geminiModel`), và Supabase tùy chọn.
- `src/services/geminiGrader.ts` — Module **Gemini AI Grader** tập trung (`systemInstruction` + strict `responseSchema`, timeout 45s, map lỗi HTTP tiếng Việt):
  - Tự đổi chuẩn chấm theo `LevelGate` (Stage 1 `A2 → B1` thực tế vs Stage 2–3 Giám khảo IELTS gắt `TR/TA, CC, LR, GRA`).
  - Tự trích 3–5 điểm yếu hay lặp từ `Active Error Log` chèn vào prompt ngầm (Grammar / Writing / Speaking).
  - Nén ảnh Task 1 sang JPEG base64 + nén/chọn định dạng ghi âm nhẹ (`audio/webm;codecs=opus` / `audio/mp4`, trần ~4.5 MB) cho 4G Android.
  - Hỗ trợ lưu 1 chạm lỗi AI tìm ra vào `Active Error Log` (chống trùng lặp & an toàn với `deletedErrorLogIds`).
- `src/context/AppContext.tsx` — State toàn cục (shift, FSRS stats, LevelGate, RPG Dynamic Mastery, Focus Timer auto-chain, Zen Mode, Dual-Skin + chế độ Sáng/Tối riêng cho từng skin + tự động đổi theo giờ `06:00–18:59` Sáng / `19:00–05:59` & ca `K3` Tối, Dexie hooks tự đồng bộ Gist debounce 4s).
- `src/utils/shiftEngine.ts` — Logic lịch xoay ca `K1/K2/K3/OFF`, xử lý mốc `00:00–07:30`, chế độ `Fast-Track` / `Standard`, Streak & giờ học tích lũy.
- `src/utils/fsrsEngine.ts` — Bộ máy `ts-fsrs` (`desiredRetention = 0.92`, preview 4 nút, Leech, deck maturity, 7-day forecast).
- `src/utils/levelGate.ts` — Bộ khóa theo cấp độ Stage 1 / Stage 2 / Stage 3 / `8.0 Stretch` và `1 Test = 1 Deep Review`.
- `src/utils/rpgEngine.ts` — Hệ thống **trần Lv. 999 (IELTS 9.0)** với `Active Level` dao động / `Peak Level`, Memory Shield HP, Inactivity Decay, hồi Lv `1.5x`, 5 chỉ số RPG (`VOC/GRM/EAR/OUT/ACC`) và **6 bậc tiến hóa song song**:
  - *Lv.1–100:* Hạt Mầm Sương Mai ↔ Tân Binh (Mộc Kiếm)
  - *Lv.101–250:* Chồi Non Rừng Xanh ↔ Chiến Binh (Thiết Đao)
  - *Lv.251–400:* Tán Cây Trưởng Thành ↔ Hiệp Khách (Thanh Kiếm)
  - *Lv.401–600:* Cổ Thụ Nở Hoa ↔ Tướng Quân (Chiến Giáp & Cờ Lệnh)
  - *Lv.601–800:* Rừng Nguyên Sinh ↔ Quốc Vương (Vương Ấn & Trường Thương)
  - *Lv.801–999:* Thánh Thụ Vĩnh Hằng ↔ Hoàng Đế (Ngọc Tỷ & Long Kỳ)
- `src/utils/questionDiagnostics.ts` — 7 dạng Reading + 5 dạng Listening IELTS, tính độ chính xác & xếp hạng Top 3 dạng yếu nhất.
- `src/utils/botanicalThemes.ts` / `src/utils/aiPrompts.ts` / `src/utils/diff.ts` / `src/utils/tts.ts` — Định nghĩa 12 chủ đề tĩnh (6 Thiên Nhiên + 6 Chiến Binh) + tự động đổi Sáng/Tối theo giờ & ca, trình tạo Prompt dự phòng Offline, chấm Strict Dictation, TTS.
- `src/data/seed*.ts` — 7 file dữ liệu chuẩn hóa 100% chủ đề Giao tiếp đời sống & IELTS (Vocab, Grammar, Practice, Errors/Links, Intensive IPA/Idea Bank, LevelGate, Quest Map).
- `src/pages/TodayPage.tsx` / `QuestMapPage.tsx` / `VocabPage.tsx` / `GrammarPage.tsx` / `PracticePage.tsx` / `ErrorLogPage.tsx` / `ProgressPage.tsx` / `LibraryPage.tsx` — 8 màn hình chính (Trang `TodayPage` chia lưới **Bento 2 cột 62%/38%** trên PC `≥1024px`, 1 cột gọn trên Android).
- `src/components/Layout.tsx` — Sidebar PC (hiển thị badge phiên bản `v1.9`), Bottom Nav Android (1 tay), thanh tiến độ Zen Mode, không dùng blur.
- `src/data/rtocCultivationData.ts` / `src/data/companionsData.ts` / `src/data/rtocMartialHeartRealms.ts` — **17 Cảnh giới Tiên Đạo RTOC** (Lv.1–999 kèm 1–14 Tinh & Sơ/Trung/Hậu/Đại Viên Mãn), 7 Đại Boss RTOC (*Nguyên Lực → Vị Lai Vương*), 12 Bảo Vật Tàng Bảo Các, **6 Đồng Minh dùng chung 3 skin**, và file dữ liệu sẵn **Võ Đạo / Tâm Đạo** cho cổng `zh-hsk`.
- `src/components/BotanicalIllustrations.tsx` / `WarriorIllustrations.tsx` / `CultivationIllustrations.tsx` / `CompanionPanel.tsx` / `QuestMapScenery.tsx` / `CozyArt.tsx` — Toàn bộ SVG tĩnh cho cả 3 thế giới & 18 chân dung Đồng Minh (6 đồng minh × 3 skin), 4 cảnh quan bản đồ mỗi skin, 12 loài cây ↔ 12 bảo vật Phòng Quân Công ↔ 12 bảo vật Tàng Bảo Các, Con dấu Hộ chiếu ↔ Ấn triện vuông đỏ ↔ Đạo Ấn/Phù Triện.
- `src/components/AiGradeResultCard.tsx` / `HighlightableTextBlock.tsx` / `QuestionTypeDiagnostics.tsx` / `GistSyncPanel.tsx` / `PronunciationLab.tsx` / `IdeaBankPanel.tsx` / `WarmupModal.tsx` / `RecoveryPolishModal.tsx` — Các module tương tác chuyên biệt.

## 3. Danh sách tính năng đang hoạt động ổn định
- **Dual-Skin Switcher & Sáng/Tối tự động riêng biệt:** Chuyển 1 chạm `🌿 Thiên nhiên` ↔ `⚔️ Chiến binh` ngay trên Dashboard & Settings; lưu cấu hình Sáng/Tối và bảng màu riêng từng skin trong `localStorage`, hỗ trợ tự đổi Sáng/Tối theo giờ (`06h–19h` / `19h–06h`) và ca đêm `K3`.
- **Gemini AI Grader trực tiếp tại 5 điểm học:**
  1. **Grammar Studio & Writing Studio:** Chấm Mandatory Output, từng đoạn Output đã lưu, và bài Writing Task 1 (gửi kèm ảnh biểu đồ/bản đồ/quy trình) / Task 2.
  2. **Speaking Pressure Mode & Pronunciation/IPA Lab:** Gửi file ghi âm `MediaRecorder` thật để AI chấm 3 mục (*Phát âm & Âm cuối `/s/, /z/, /t/, /d/, /ed/`*, *Độ trôi chảy & Ngữ điệu*, *Ngữ pháp & Từ vựng*).
  3. **Sổ lỗi sai (`Active Error Log`):** Nút `✨ Kiểm tra câu sửa` trước khi lưu (kèm nút 1 chạm áp dụng câu gợi ý).
  4. **Strict Dictation:** Nút `✨ Giải thích lỗi nghe` sau khi đối chiếu có từ sai (nối âm, nuốt âm, dạng yếu, `-s/-ed/a/an/the`).
  5. **IELTS Idea Bank:** Nút `✨ Soát ý & Collocations` trên từng thẻ ý tưởng.
  - Kèm nút 1 chạm **`+ Lưu vào Sổ lỗi sai`** trên từng lỗi AI tìm ra và chế độ dự phòng **Copy Prompt** khi Offline/chưa cài Key.
- **Lịch đi ca thông minh (`K1/K2/K3/Nghỉ`) + 2 cường độ (`Fast-Track` / `Standard`):** Tự rollover ngày mới, xử lý `00:00–07:30`, banner nhắc ca ngày mai, **Campfire Mode ca K3** (khóa từ mới về `0`, tùy chọn `+5` khi khỏe, 2 bước nhẹ bật Khiên chống tụt cấp), Focus Timer vòng tròn tự nối chặng & **Zen Focus Mode** (vào làm bài tự ẩn banner trang trí).
- **Dynamic Mastery RPG (Trần Lv. 999) & Quest Map (`/#/map`):** `Active Level` dao động + `Peak Level`, Memory Shield / Giáp Phòng Thủ, ải **Rỉ sét / Ải bị vây** khi gián đoạn `≥2 ngày`, hồi Lv `1.5x`, bản đồ chiến dịch *Quan Ải Cổ Đạo → Trường Thành 6.5 → Hoàng Thành 7.5 → Thiên Đỉnh 9.0* + Cổng ẩn `zh-hsk`, biểu đồ 7d/30d & Radar 5 chỉ số.
- **LevelGate & 4-Step Loop (`Làm → Chữa → Học → Lặp lại`):** Stage 1 mở sẵn, Stage 2–3 & `8.0 Stretch` khóa theo điều kiện thực tế (có Override thủ công trong Library/Settings), lan can 80/20 tối đa 4 nguồn Active ở Stage 1.
- **SRS `ts-fsrs`:** `desiredRetention` tùy chỉnh (mặc định `0.92`), Hardcore Recall bắt gõ Cloze, lật thẻ tức thì, Undo (`Ctrl+Z`), Bury, Suspend (`@`), Leech tự đẩy Error Log, Heatmap & dự báo 7 ngày.
- **Grammar Mastery Gate:** Test chẩn đoán đầu vào, 4 nhóm *English Grammar in Use*, làm 100% (hoặc 50%), vòng **Error Re-drill** bắt buộc đúng 100%, viết đoạn ngắn có tô sáng cấu trúc.
- **4-Skill Practice & 4 công cụ Study4/YouPass:** Strict Dictation, 44 âm IPA + 6 nhóm lỗi phát âm Việt, Speaking Pressure Mode (30–45s / Part 2 `1p prep → mờ note → 2p nói` + WPM), Reading + **Highlight 2 màu & Ghi chú inline** (dùng cả trong Dictation), **Mini-Passage 20p / Full 60p & Single-Section 10p / Full 30p Timer**, **Writing Guided 4 Steps** kéo Idea Bank + Task 1 Visual Lab + Safe→Stretch, **Bảng Bắt bệnh 12 dạng câu hỏi IELTS**.
- **Vườn 12 loài cây ↔ Phòng Quân Công Phương Đông & Hộ chiếu Con dấu ↔ Ấn triện vuông đỏ chu sa.**
- **Đồng bộ PC ↔ Android & Importer:** Private GitHub Gist Sync (debounce 4s, Smart Merge + Tombstone `deletedErrorLogIds`) + ghép nối 1 chạm bằng mã QR tạo/quét cục bộ (có checkbox opt-in kèm Gemini Key), Export/Import `.json`, CSV/TSV Anki & JSON Importer.

## 4. Các quy tắc bắt buộc KHÔNG ĐƯỢC PHÁ VỠ
- **100% Tĩnh, Không Blur, Không Nhãn Thừa, Không Tông Đen Gắt:** Tuyệt đối **KHÔNG** thêm `@keyframes` nền, **KHÔNG** dùng `backdrop-filter` / `backdrop-blur-*`, **KHÔNG** đặt nhãn thừa kiểu `"100% Tĩnh · Siêu tiết kiệm pin"`, và **KHÔNG** để SVG hoặc theme tối rơi về màu đen `#000` (luôn dùng 12 palette giấy/đêm dịu + tương phản chữ `≥ 4.5:1`).
- **Tách bạch dữ liệu học & lớp hiển thị (Dual-Skin):** Chuyển đổi `Botanical ↔ Warrior` CHỈ đổi CSS variables, SVG tĩnh, icon và lời dẫn; dùng chung 100% dữ liệu IndexedDB & logic học; lưu Sáng/Tối và bảng màu riêng cho 2 skin trong `localStorage`.
- **Tách bạch lịch ca và nội dung học:** `K1/K2/K3/OFF` chỉ điều chỉnh lịch & cường độ học; **KHÔNG** đưa từ vựng/ví dụ đi ca hay nhà máy vào `src/data/*.ts` (100% chủ đề Giao tiếp đời sống & IELTS).
- **An toàn Ca đêm K3:** Ở mọi Stage, ca K3 mặc định khóa từ mới về `0` (chỉ mở tối đa `+5` khi bật tay "Hôm nay khỏe") và chỉ giữ nhiệm vụ nhẹ để bảo vệ Streak/HP.
- **Dexie Migration & Error Log Tombstone không hồi sinh lỗi đã xóa:**
  - Khi thêm bảng/index mới trong `src/db/database.ts`, luôn tạo `.version(N+1).stores(...)` mới giữ nguyên toàn bộ bảng cũ — không sửa đè version cũ.
  - Không bao giờ seed lại Error Log mẫu khi `starterErrorLogSeeded === true` (kể cả khi `length === 0`); mọi thao tác xóa Error Log phải gọi `dataService.deleteErrorLogWithTombstone(id)` để ghi vào `deletedErrorLogIds` và lọc bỏ khi Smart Merge.
- **Tương thích ngược Backup/Restore JSON & Bảo mật tuyệt đối Key/Token:**
  - `dataService.importBackup` phải chấp nhận cả `app: 'ielts-path-pwa'` lẫn `'fluentpath-pwa'` và chịu được các trường mới dạng optional (`syncMeta?`, `questionTypeStats?`, `readingHighlights?`, `rpgState?`...).
  - `sanitizeSettingsForExport` luôn loại bỏ `gistToken`, `supabaseAnonKey`, `geminiApiKey`, `geminiModel` và cài đặt cục bộ theo thiết bị (`skinMode`, `botanicalTheme`, `warriorTheme`, `cultivationTheme`, `motionEnabled`, `atmosphereMode`, `autoEcoBelow20`); **KHÔNG** đưa `audioAssets`/`visualAssets` nhị phân lên Gist; **KHÔNG** ghi cứng token/API key vào mã nguồn (chỉ ghép nối Gemini Key qua QR cục bộ khi người dùng tự tích chọn checkbox opt-in).
- **KHÔNG dùng yếu tố Hồi Quy trong Tu Tiên RTOC:** Ải Rỉ sét hiển thị là *"Tâm Ma Quấy Nhiễu — Tu Bổ Căn Cơ"*, tuyệt đối không dùng chữ Hồi Quy hay Luân Hồi Bàn.
- **Đa ngôn ngữ (`EN / VI`):** Nút chuyển ngôn ngữ chỉ đổi UI (nhãn, nút, menu); **luôn giữ nguyên tiếng Việt** cho nghĩa từ vựng, giải thích ngữ pháp/đáp án, khẩu hình IPA, nhận xét Gemini AI và ghi chú lỗi sai.
- **Chuẩn GitHub Pages & Cảm ứng di động:** Giữ `HashRouter`, đường dẫn tương đối (`base: './'`, `./icons/...`), và vùng bấm nút chính `≥ 44px` trên Android (`375px–430px`).

## 5. Lưu ý build trên GitHub Actions & lỗi đã từng gặp / cách xử lý
- **Lỗi SVG rơi về màu đen `#000` (ĐÃ XỬ LÝ):** Tailwind CSS v3 chỉ hỗ trợ thang opacity bội số của 5 (`/10`, `/15`, `/20`, `/25`...). Dùng `fill-sage/18`, `fill-sage/22`, `fill-sage/32` sẽ không sinh CSS khiến trình duyệt tô đen mặc định và nhấn chìm chữ. **Quy tắc:** Trong SVG luôn viết class màu chuẩn (`fill-sage`) kết hợp thuộc tính SVG `fillOpacity="0.18"` / `strokeOpacity="0.45"`, và đặt scrim `bg-gradient-to-r from-surface via-surface/95 to-transparent` sau chữ trên banner.
- **Strict TypeScript (`noUnusedLocals`) khi chạy `npm run build`:** GitHub Actions chạy `tsc && vite build`; mọi biến/import/helper thừa sau khi refactor sẽ làm fail build. Luôn chạy `npm run build` xác nhận 0 lỗi TS trước khi push.
- **Môi trường Windows cục bộ:** Node.js nằm tại `C:\Users\ADMIN\AppData\Local\Programs\nodejs` (dùng `npm.cmd` trong PowerShell 5.1 vì execution policy chặn `npm.ps1`, nối lệnh bằng `;` thay vì `&&`). Không có `git` CLI cục bộ; triển khai qua `gh.cmd` (Git Data API: `trees` với `base_tree` → `commits` → `PATCH refs/heads/main`, tự giữ nguyên blob SHA của các icon PNG trong `public/icons/`).
- **Cảnh báo GitHub Actions không lỗi:** Runner báo deprecation Node 20 trên `actions/checkout@v4`, `setup-node@v4`, `upload-pages-artifact@v3` (tự chạy trên Node 24) và Vite chunk warning `> 500 kB` (bundle single-chunk ~1.36 MB / ~404 KB gzip) — cả hai không làm fail deploy.
- **Cập nhật PWA trên PC & Android:** Service Worker đã bật `registerType: 'autoUpdate'`, `skipWaiting: true`, `clientsClaim: true` và hiển thị badge phiên bản (`v1.9`) ở góc dưới thanh menu để kiểm tra nhanh 2 máy đã khớp cùng bản build chưa.
