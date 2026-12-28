# FluentPath — Personal English Learning PWA (A2 → B1 → IELTS)

Ứng dụng web học Tiếng Anh cá nhân tối giản (Low-dopamine / Deep Focus), hỗ trợ **lịch đi ca K1 / K2 / K3 / Nghỉ**, **khóa theo cấp độ (Level-Gated Unlocking)**, đổi **giao diện hoàn toàn sang Tiếng Anh (`EN / VI`)** trong khi vẫn giữ tiếng Việt cho nghĩa từ & giải thích, từ vựng SRS (SM-2), ngữ pháp tương tác, luyện 4 kỹ năng, sổ lỗi sai 2 phút và học **offline** trên cả **PC** lẫn **Android**.

---

## 1. Tạo repo và đẩy code lên GitHub Pages (miễn phí)

App đã được cấu hình sẵn `HashRouter`, đường dẫn tương đối (`base: './'`) và workflow tự động tại `.github/workflows/deploy.yml`.

### Cách A — Dùng Git CLI (nhanh nhất)
1. Đăng nhập GitHub và tạo một repository mới (ví dụ: `lo-trinh-75`), để **Public** (GitHub Pages miễn phí cho repo Public).
2. Mở Terminal/PowerShell tại thư mục dự án và chạy:
```bash
git init
git add .
git commit -m "Initial commit: Lo Trinh 7.5 PWA"
git branch -M main
git remote add origin https://github.com/<ten-github-cua-ban>/lo-trinh-75.git
git push -u origin main
```
3. Trên GitHub, vào **Settings → Pages → Build and deployment → Source** và chọn **GitHub Actions**.
4. Chờ ~1–2 phút trong tab **Actions** báo tích xanh. Link web của bạn sẽ có dạng:
   `https://<ten-github-cua-ban>.github.io/lo-trinh-75/`

### Cách B — Không cài Git (tải lên trực tiếp trên web)
1. Tạo repo mới trên GitHub → chọn **Add file → Upload files** → kéo toàn bộ file/thư mục trong dự án lên (trừ `node_modules` và `dist`) → bấm **Commit changes** vào nhánh `main`.
2. Vào **Settings → Pages → Source: GitHub Actions**. GitHub sẽ tự chạy `npm ci` và `npm run build` rồi xuất bản lên GitHub Pages.

> **Chạy thử trên máy cá nhân (tùy chọn):**
> ```bash
> npm install
> npm run dev
> ```

---

## 2. Cài app dùng mượt như ứng dụng gốc (Offline)

### Trên điện thoại Android (Chrome)
1. Mở link GitHub Pages bằng trình duyệt **Google Chrome**.
2. Chạm nút **3 chấm (⋮)** góc trên bên phải → chọn **Thêm vào màn hình chính (Add to Home screen)** → **Cài đặt (Install)**.
3. Biểu tượng **Lộ Trình 7.5** màu xanh lá dịu sẽ xuất hiện trên màn hình chính, mở toàn màn hình không thanh địa chỉ và dùng được cả khi tắt mạng.

### Trên PC (Chrome / Edge)
1. Mở link GitHub Pages trên Chrome hoặc Microsoft Edge.
2. Nhìn góc phải thanh địa chỉ, bấm biểu tượng **Cài đặt ứng dụng (Install)** → **Install**.
3. Dùng phím tắt trên PC trong mục Từ vựng SRS: `Space` (lật thẻ), `1/2/3/4` (Again/Hard/Good/Easy), `@` (ẩn từ đã biết — Suspend).

### Đồng bộ tiến độ giữa PC ↔ Android
- Vào **Kho nội dung & Sao lưu** → bấm **Export Backup (.json)**.
- Gửi file `.json` qua Google Drive / Zalo Cloud sang thiết bị còn lại → chọn chế độ **Gộp thông minh** → bấm **Import Backup (.json)**.

---

## 3. Mẫu file `.csv` và `.json` để nạp thêm dữ liệu ngay trên UI

Bạn không cần sửa mã nguồn. Vào mục **Kho nội dung & Sao lưu** trên app để nạp:

### A. Nạp bộ *4000 Essential English Words* (CSV hoặc file `.txt` xuất từ Anki)
Lưu file dạng UTF-8 (hỗ trợ dấu phẩy `,` hoặc dấu Tab `\t` xuất trực tiếp từ Anki):

```csv
word,meaning_vi,ipa,example,unit
benefit,lợi ích,/ˈbenɪfɪt/,Daily reading brings a huge benefit to vocabulary.,3
certain,chắc chắn,/ˈsɜːtən/,I am certain that steady practice works.,3
chance,cơ hội,/tʃɑːns/,Take every chance to speak English aloud.,3
```

Trên giao diện **Anki / CSV / TSV Importer**, bạn chỉ cần chọn file, chọn **Book 1** hoặc **Book 2**, kiểm tra ghép cột và bấm nạp.

### B. Bổ sung Unit Ngữ pháp / Bài Nghe / Đọc Band 7.5+ (JSON)
Bấm **"Tải file JSON mẫu"** ngay trong app hoặc dùng cấu trúc sau:

```json
{
  "type": "grammar",
  "items": [
    {
      "id": "cam-u1-present",
      "trackId": "en-ielts",
      "stage": 2,
      "groupId": "advanced",
      "groupName": "Giai đoạn 2 — Cambridge Grammar for IELTS",
      "unitRange": "Cam Unit 1",
      "title": "Present Tenses in Academic Context",
      "titleVi": "Thì hiện tại trong ngữ cảnh học thuật IELTS",
      "summaryVi": "Dùng Hiện tại đơn mô tả biểu đồ tĩnh và lập luận chung.",
      "formulas": ["The chart illustrates...", "Data indicates that..."],
      "keyRulesVi": ["Chú ý chia động từ số ít sau The percentage of..."],
      "commonMistakeVi": "Quên -s ở ngôi thứ 3 số ít.",
      "weakFlag": false,
      "personalSentences": [],
      "exercises": [
        {
          "id": "cam1-q1",
          "prompt": "The table _____ the average commute time across five cities.",
          "type": "choice",
          "options": ["compare", "compares", "comparing"],
          "answer": "compares",
          "explanationVi": "Chủ ngữ số ít The table → compares."
        }
      ]
    }
  ]
}
```

### C. Mở rộng sang Tiếng Trung (HSK 1 → 4) sau này
1. Vào **Kho nội dung & Sao lưu → Lộ trình ngôn ngữ (Track Switcher)** → bấm mở khóa **Tiếng Trung HSK 1→4**.
2. Chuyển sang track `zh-hsk` và nạp từ vựng CSV (cột `pronunciation` dùng cho **Pinyin**, trường `scriptExtra` hỗ trợ Hán tự / bộ thủ / thanh điệu) mà không ảnh hưởng lộ trình Tiếng Anh.
