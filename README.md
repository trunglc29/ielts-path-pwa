# FluentPath — Intensive Fast-Track English PWA (A2 → B1 → IELTS 6.5 → 7.5+)

Ứng dụng web học Tiếng Anh cá nhân phong cách **Cozy Soft Stationery** (dịu mắt, ấm áp, tập trung sâu), thiết kế cho người đi làm xoay ca (**K1 / K2 / K3 / Nghỉ**) theo lộ trình **Level-Gated** từ A2 đến IELTS 7.5+ (hỗ trợ chuyển giao diện `EN / VI`, giữ nguyên nghĩa/giải thích tiếng Việt và nhánh `zh-hsk` khóa ẩn).

### Điểm nổi bật phiên bản Intensive Fast-Track
- **Lịch đi ca cường độ cao (Fast-Track mặc định + nút gạt Standard 40p):** `K1/K2` 75–90p (5 chặng nối tiếp), `Nghỉ` 110–120p (kèm Mini-Test & Chữa đề), `K3` 25–30p (khóa từ mới = `0`, tùy chọn mở +5 từ khi khỏe) + **Zen Focus Mode** ẩn menu khi làm bài bấm giờ + **Auto-Chain Timer** & thống kê tổng giờ thực tế (`500–800h`).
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

## 3. Đồng bộ PC ↔ Android (JSON hoặc Supabase Cloud Sync tùy chọn)

App hoạt động theo kiến trúc **Offline-First** (IndexedDB luôn là bộ nhớ chính, không cần mạng và không báo lỗi khi chưa cấu hình Cloud).

### Cách A — Xuất / Nhập `.json` 1 chạm (không cần tài khoản)
Vào **Kho nội dung & Sao lưu (Library)** → **Export Backup (.json)** → gửi sang thiết bị kia → chọn **Gộp thông minh (Smart Merge)** → **Import Backup (.json)**.

### Cách B — Bật đồng bộ tự động qua Supabase miễn phí (Tùy chọn)
1. Tạo 1 project miễn phí tại [supabase.com](https://supabase.com/).
2. Mở **SQL Editor** trên Supabase, dán toàn bộ nội dung file [`supabase_schema.sql`](./supabase_schema.sql) và bấm **Run** (tạo bảng `fluentpath_backups` kèm Row Level Security bảo mật theo từng tài khoản).
3. Vào **Authentication → URL Configuration**, thêm URL GitHub Pages của bạn vào **Site URL / Redirect URLs**.
4. Trên app FluentPath, vào **Kho nội dung & Sao lưu → Cloud Sync (Supabase)**, dán `Project URL` và `Anon Public Key` → nhập Email nhận **Magic Link** → bấm **Push lên Cloud** / **Pull & Smart Merge** bất cứ lúc nào.

---

## 4. Nạp thêm từ vựng CSV/Anki, JSON theo cấp độ & Tiếng Trung HSK
- **Anki / CSV / TSV:** Vào **Kho nội dung & Sao lưu**, tải file `.csv`/`.txt` dạng `word,meaning_vi,ipa,contextSentence,unit` (tự động lưu câu ngữ cảnh in đậm từ đích).
- **JSON mở rộng Stage 2–3:** Tải file JSON mẫu ngay trong app (hỗ trợ `requiredStage: 1 | 2 | 3` và `contextSentence`).
- **Tiếng Trung (HSK 1→4):** Mở khóa trong **Library → Track Switcher** mà không ảnh hưởng dữ liệu Tiếng Anh.
