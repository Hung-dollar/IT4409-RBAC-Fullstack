## Bước 1: Tạo CSDL trên MongoDB Atlas (miễn phí M0)

1. Đăng nhập https://cloud.mongodb.com (có thể đăng nhập bằng Google).
2. Tạo **Cluster Free (M0)** (chọn region gần Việt Nam như **Singapore `ap-southeast-1`**).
3. Vào **Security → Database Access → Add New Database User**:
   - Tạo user (ví dụ `202416505` / mật khẩu mạnh không chứa ký tự đặc biệt `@ : / ? #`, hoặc dùng chữ + số để khỏi phải URL-encode).
   - Quyền: **Read and write to any database**.
4. Vào **Security → Network Access → Add IP Address**:
   - Chọn **Allow Access from Anywhere (`0.0.0.0/0`)** (bắt buộc để Render kết nối được, và chụp **Ảnh S02** phần Network Access).
5. Vào **Database → Connect → Drivers**, copy chuỗi kết nối dạng:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/it4409_rbac?retryWrites=true&w=majority`
   *(Nhớ thêm `/it4409_rbac` trước dấu `?`)*.

---

## Bước 2: Chạy thử và Seed dữ liệu ở máy local

Mở PowerShell tại `C:\Users\phamm\.gemini\antigravity\scratch\rbac-app\backend`:

```powershell
npm install
Copy-Item .env.example .env
```

Mở file `backend/.env` điền:
- `MONGODB_URI`: chuỗi từ Bước 1
- `JWT_SECRET`: chuỗi ngẫu nhiên dài (ví dụ `hust-it4409-rbac-202416505-secret-key-2026`)
- `CORS_ORIGINS`: `http://127.0.0.1:5500,http://localhost:5500`

Chạy seed và bật server:
```powershell
node seed.js
npm start
```
Kiểm tra: màn hình in `Đã tạo 10 quyền, 5 role, 14 người dùng.` và `Server running on http://localhost:3001`.

Chụp **Ảnh S02** trên MongoDB Atlas: vào **Browse Collections → `it4409_rbac` → `users`** (mở rộng 1 user để thấy `passwordHash` đã băm và `roles` là mảng `ObjectId`; nhớ che bớt chuỗi hash khi dán vào báo cáo).

---

## Bước 3: Tạo repo public trên GitHub và Push code

1. Vào https://github.com/new:
   - Repository name: `it4409-rbac-fullstack` (hoặc tên bạn muốn)
   - Chọn **Public** → bấm **Create repository**.
2. Tại `C:\Users\phamm\.gemini\antigravity\scratch\rbac-app`, chạy:
   ```powershell
   git branch -M main
   git remote add origin https://github.com/<username-github-cua-ban>/it4409-rbac-fullstack.git
   git push -u origin main
   ```
   *(Lưu ý: kiểm tra `git status` để chắc chắn `.env` và `node_modules/` KHÔNG bị đẩy lên GitHub).*

---

## Bước 4: Triển khai Backend lên Render (Web Service Free)

1. Đăng nhập https://render.com bằng tài khoản GitHub.
2. Bấm **New + → Web Service** → chọn repo `it4409-rbac-fullstack`.
3. Điền thông số:
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Instance Type**: `Free`
4. Vào mục **Environment Variables**, thêm:
   - `MONGODB_URI`: chuỗi MongoDB Atlas (có `/it4409_rbac`)
   - `JWT_SECRET`: chuỗi bí mật khác với local (tự đặt)
   - `ACCESS_TOKEN_TTL`: `3600`
   - `CORS_ORIGINS`: tạm để `http://127.0.0.1:5500` (sẽ cập nhật URL Netlify ngay ở Bước 5)
5. Bấm **Deploy Web Service**. Đợi trạng thái **Live** và lấy URL Backend (ví dụ `https://it4409-rbac-api.onrender.com`).
6. Mở thử `https://<backend-url>/api/v1/health` thấy `{"status":"ok"}`.

---

## Bước 5: Triển khai Frontend lên Netlify

1. Mở `frontend/index.html`, sửa **duy nhất 1 dòng**:
   ```js
   const API_BASE = "https://<backend-url-render-cua-ban>/api/v1";
   ```
2. Commit & push thay đổi này lên GitHub:
   ```powershell
   git add frontend/index.html
   git commit -m "chore(frontend): point API_BASE to online backend"
   git push
   ```
3. Đăng nhập https://app.netlify.com bằng GitHub:
   - **Add new site → Import an existing project → GitHub** → chọn repo của bạn.
   - **Base directory**: `frontend`
   - **Publish directory**: `frontend` (hoặc `.` nếu Base directory đã là `frontend`)
   - **Build command**: để trống.
   - Bấm **Deploy site**, lấy URL Frontend (ví dụ `https://rbac-202416505.netlify.app`).
4. Quay lại **Render → Environment Variables**, cập nhật:
   - `CORS_ORIGINS` = `https://<frontend-netlify-url>` (không có dấu `/` ở cuối!).
   - Render sẽ tự redeploy. Sau khi **Live**, chụp **Ảnh S01** trên Render (nhớ che các giá trị bí mật!).

---

## Bước 6: Kiểm thử Postman T01–T24 trên bản online

1. Mở Postman → **Import** file `postman/RBAC_Fullstack.postman_collection.json`.
2. Chọn Collection → tab **Variables**, đổi `baseUrl` thành `https://<backend-url>/api/v1` → bấm **Save**.
3. Bấm **Run collection** (Collection Runner).
4. Chạy toàn bộ `00. Setup`, `01. Test cases T01-T24`, `99. Cleanup`.
5. Kiểm tra mọi assertion đều Pass, chụp **Ảnh S15**.

---

## Bước 7: Lấy số liệu và Chụp ảnh cho Báo cáo (Mục 5.5, 6, 7, 8)

- **Mục 5.5 (Network DevTools, bật `Disable cache`)**:
  - Đo lần truy cập đầu tiên sau khi Render ngủ > 15 phút (cold start).
  - Đo `POST /auth/tokens`, `GET /users?page=1&limit=10`, `GET /users?page=1&limit=100`.
  - Mở trang Người dùng rồi bấm `Khóa` 1 người dùng, đếm số request `OPTIONS`.
- **Ảnh S00**: Tự vẽ sơ đồ triển khai (draw.io / Excalidraw) với domain thật của bạn (Netlify ↔ Render ↔ MongoDB Atlas) và đánh dấu chỗ xảy ra `OPTIONS` preflight.
- **Ảnh S03–S14**: Đăng nhập lần lượt `202416505@sis.hust.edu.vn` (`Admin@2026`), `202416200@sis.hust.edu.vn` (`Manager@2026`), `20235283@sis.hust.edu.vn` (`Member@2026`) trên URL Netlify để chụp đúng từng yêu cầu trong mẫu báo cáo.
- **Ảnh S16 (Mục 7.3)**: Đăng nhập tài khoản `member` trên Netlify, mở DevTools Console chạy đoạn `fetch` gọi `POST <BACKEND_URL>/api/v1/users`, chụp kết quả `403`.
- **Ảnh S17–S19 (Mục 8)**:
  - **S17 (Câu 1)**: Thêm tạm `console.log([...req.permissions]);` ở đầu handler `PUT /:userId/roles/:roleId` (`backend/routes/users.js:178`), gọi gán vai trò `auditor` bằng `user-manager`, chụp log rồi xóa dòng log đó.
  - **S18 (Câu 2)**: Chạy ở local, tạm xóa `requirePermission("users:delete")` ở `backend/routes/users.js:160` (hoặc bỏ `escapeRegex` ở dòng `58`), gọi request chụp kết quả lỗi bảo mật, sau đó khôi phục code và chụp lại kết quả đúng.
  - **S19 (Câu 5)**: Mở 2 cửa sổ trình duyệt (cửa sổ thường + ẩn danh) trên bản online: A đăng nhập `user-manager` (`202416200`), B đăng nhập `super-admin` (`202416505`). B gỡ vai trò `user-manager` của A. A bấm tìm kiếm/lọc/phân trang trên UI và mở Network chụp lỗi `403`.
  *(Nhớ gán lại `user-manager` cho `202416200` sau khi chụp xong S19!).*
