# FluentPath — Intensive Cozy RPG English PWA (A2 → 6.5 → IELTS 7.5+)

Ứng dụng web học Tiếng Anh cá nhân phong cách **Cozy Soft Stationery RPG — Cấp độ Dao Động (Dynamic Mastery)**, thiết kế cho người đi làm xoay ca (**K1 / K2 / K3 / Nghỉ**) theo lộ trình **Level-Gated** từ A2 đến IELTS 7.5+ (cổng ẩn `8.0 Stretch` & `zh-hsk`, hỗ trợ đổi giao diện `EN / VI` mà vẫn giữ nghĩa & giải thích tiếng Việt).

### Điểm nổi bật phiên bản Intensive Cozy RPG
- **Cấp độ Dao Động (`Active Level` & `Peak Level`):**
  - Tăng khi qua ải mới (`1★/2★/3★`), hạ **Boss**, dọn sạch `ts-fsrs` / lên `Mature` hoặc triệt tiêu lỗi lặp lại (3 lần gõ đúng liên tiếp).
  - Giảm khi làm `< 70%`, lặp lại lỗi cũ, thẻ thành `Leech` hoặc bỏ học `≥ 2 ngày liên tiếp` (đánh dấu 1–2 ải cũ thành **Rỉ sét**). Ca đêm **K3 Campfire Mode** chỉ cần xong 2 nhiệm vụ nhẹ là bật Khiên chống tụt cấp!
  - **Đánh bóng kiến thức (Recovery Boost 1.5x):** Nút 1 chạm giúp hồi Level nhanh gấp 1.5x và làm sáng lại ải Rỉ sét khi đạt `≥ 85%`.
  - **Biểu đồ dao động Active Level (7d / 30d)** & **Radar 5 chỉ số thật (`VOC / GRM / EAR / OUT / ACC`)** trong tab Tiến độ.
- **Bản đồ Ải (Quest Map) & Avatar Mầm Cây Học Giả:** Con đường uốn lượn 3 Chương (*Rừng Nền Tảng A2→B1*, *Thành Trì 6.0*, *Đỉnh 7.5*) khóa theo `LevelGate` + tự bật **Zen Focus Mode** khi bước vào làm bài.
- **Lịch đi ca cường độ cao (Fast-Track mặc định + nút gạt Standard 40p):** `K1/K2` 75–90p (5 chặng nối tiếp), `Nghỉ` 110–120p (kèm Boss Raid Tuần), `K3` Campfire Mode 20–30p (khóa từ mới `= 0`, tùy chọn +5 khi khỏe).
- **SRS chuẩn Anki hiện đại (`ts-fsrs`):** `desiredRetention = 0.92`, `LearningSteps (1m, 10m)`, **Hardcore Recall** (ép gõ Cloze), `Undo (Ctrl+Z)`, `Bury`, `Suspend (@)`, tự gắn nhãn **Leech (>6 lần quên)** đẩy sang Sổ lỗi sai, kèm **Review Heatmap 16 tuần** & **dự báo tải ôn 7 ngày**.
- **Desirable Difficulty:** Grammar 100% bài tập + vòng **Error Re-drill** bắt sửa đúng 100% + đoạn output 50–80 chữ tô sáng cấu trúc; **Strict Dictation** chấm chặt `-s/-es`, `-ed`, `a/an/the`, dấu câu & tốc độ đến `1.25x`.
- **6 mảnh ghép cho 6.5 → 7.5+:**
  1. **IPA & Pronunciation Lab** (44 âm IPA + 6 bẫy phát âm người Việt + ghi âm so sánh).
  2. **Native Audio & Immersion Tracker** (mục tiêu ≥20p/ngày + vườn cây mầm).
  3. **Speaking Pressure Mode** (No-Script 30s/45s, Part 2 `1p chuẩn bị tối đa 15 từ khóa → tự mờ → 2p nói`, đo **WPM** & đếm từ lặp).
  4. **Writing Task 1 Visual Lab** (dán `Ctrl+V`/tải ảnh biểu đồ lưu offline IndexedDB, chia đôi màn hình PC / ảnh ghim thu gọn Android, đồng hồ `20p/40p`, bảng tra từ ẩn khi bật Exam Mode, **Strict AI Examiner Prompt**).
  5. **Exam Mode & Speed Reading WPM** (khóa tua lại Listening 1 lượt + đo WPM Reading + `1 Test = 1 Deep Review`).
  6. **IELTS Idea Bank** (10 chủ đề lớn, thẻ 4 ô siêu gọn) + **Khu vườn học tập theo tuần (Growth Garden)**.

---

## 1. Triển khai miễn phí lên GitHub Pages

App cấu hình sẵn `HashRouter`, `base: './'`, PWA offline Service Worker và GitHub Actions tại `.github/workflows/deploy.yml`.

1. Đẩy mã nguồn lên nhánh `main` của repository Public trên GitHub.
2. Vào **Settings → Pages → Build and deployment → Source** → chọn **GitHub Actions**.
3. Sau 1–2 phút khi tab **Actions** báo tích xanh, mở link:
   `https://<ten-github-cua-ban>.github.io/<ten-repo>/`

---

## 2. Cài app lên điện thoại Android & PC (Học Offline 100%)

- **Android (Chrome):** Mở link GitHub Pages → chạm **⋮** → **Thêm vào màn hình chính (Install app)** → dùng toàn màn hình bằng 1 tay với thanh điều hướng nổi.
- **PC (Chrome / Edge):** Bấm biểu tượng **Install** trên thanh địa chỉ. Phím tắt SRS: `Space` (lật), `1/2/3/4` (Again/Hard/Good/Easy), `Ctrl+Z` (Undo), `@` (Suspend).

---

## 3. Đồng bộ PC ↔ Android (Private GitHub Gist + Quét QR — Khuyên dùng)

App hoạt động theo kiến trúc **Offline-First** (IndexedDB luôn là bộ nhớ chính để học mượt kể cả khi mất mạng; các file audio `.mp3` và ảnh biểu đồ nặng nằm cục bộ trên máy, chỉ đồng bộ dữ liệu JSON nhẹ).

### Cách A — Private GitHub Gist Sync + Quét mã QR (1 chạm, không cần cài server)
1. **Trên PC:** Vào **Kho nội dung & Sao lưu (Library) → Đồng bộ nhanh (Private GitHub Gist + QR)** → bấm **"Tạo GitHub Token (chỉ quyền gist)"** (mở sẵn link có tích duy nhất quyền `gist`).
2. Tạo token, dán vào ô trên app và bấm **Kết nối Secret Gist**. App tự tạo (hoặc tìm lại) một **Secret Gist riêng tư** chứa tệp `fluentpath-sync.json` (tự tương thích ngược với `english-app-sync.json` cũ). Token chỉ nằm trong `localStorage` của thiết bị và không bao giờ xuất hiện trong mã nguồn hay nội dung Gist.
3. **Trên điện thoại Android:** Bấm **"Hiện mã QR ghép nối điện thoại"** trên PC (QR tạo 100% cục bộ trên trình duyệt) → mở app trên Android → bấm **"Quét mã QR từ PC"** (hoặc dùng ô dán mã dự phòng nếu không mở camera).
4. Từ đó, app tự kéo dữ liệu mới khi mở và tự đồng bộ ngầm (debounce 4 giây, **Smart Merge theo `updatedAt`**) sau mỗi lần tick nhiệm vụ / ôn thẻ / ghi lỗi.

### Cách B — Xuất / Nhập `.json` thủ công hoặc Supabase (tùy chọn)
- **Thủ công:** Vào **Kho nội dung & Sao lưu** → **Export Backup (.json)** / **Import Backup (.json)** (chế độ **Gộp thông minh**).
- **Supabase (tùy chọn thay thế):** Mở ngăn *"Tùy chọn thay thế: Đồng bộ qua Supabase Cloud"* và dán [`supabase_schema.sql`](./supabase_schema.sql) nếu muốn dùng database riêng.

---

## 4. Nạp thêm từ vựng CSV/Anki, JSON theo cấp độ & Tiếng Trung HSK
- **Anki / CSV / TSV:** Vào **Kho nội dung & Sao lưu**, tải file `.csv`/`.txt` dạng `word,meaning_vi,ipa,contextSentence,unit` (tự động lưu câu ngữ cảnh in đậm từ đích).
- **JSON mở rộng Stage 2–3:** Tải file JSON mẫu ngay trong app (hỗ trợ `requiredStage: 1 | 2 | 3` và `contextSentence`).
- **Tiếng Trung (HSK 1→4):** Mở khóa trong **Library → Track Switcher** mà không ảnh hưởng dữ liệu Tiếng Anh.
