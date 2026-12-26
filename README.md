# Atlas Tasks — Web Todo App (MERN + TypeScript)

Ứng dụng quản lý công việc hỗ trợ nhân viên theo dõi nhiệm vụ, mức độ ưu tiên, thời hạn hoàn thành và thống kê tiến độ.

## Kiến trúc Monorepo

- `server/`: Backend REST API (Node.js, Express, TypeScript, Mongoose, Zod)
- `client/`: Frontend Web App (React 19, Vite, TypeScript, Tailwind CSS v4)

## Tính năng chính

1. **Thêm / Cập nhật / Xóa công việc** (có hộp thoại xác nhận xóa & cảnh báo nếu hạn hoàn thành ở quá khứ).
2. **Đánh dấu hoàn thành 2 chiều** (click 1 lần hoặc kéo-thả trên Kanban Board).
3. **Hai chế độ xem**: Bảng Kanban 4 cột (`Cần làm`, `Đang làm`, `Hoàn thành`, `Quá hạn`) và Danh sách bảng chi tiết.
4. **Bộ lọc & Tìm kiếm**: Tất cả, Chưa hoàn thành, Đã hoàn thành, Ưu tiên cao, Quá hạn + lọc mức ưu tiên + sắp xếp + tìm kiếm debounce.
5. **Thống kê trực quan**: Tổng số việc, Hoàn thành, Chưa hoàn thành, Quá hạn (tự động cập nhật khi thao tác và tự kiểm tra quá hạn mỗi phút).
6. **Phím tắt tiện dụng**: `N` (tạo mới), `Ctrl+K` hoặc `/` (tìm kiếm), `Esc` (đóng hộp thoại).

---

## Cài đặt & Chạy Local

### 1. Cấu hình biến môi trường

Tạo `server/.env` từ `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/todo_app?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

Tạo `client/.env` từ `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Chạy Backend & Frontend
```bash
# Terminal 1 - Backend
cd server
npm install
npm run dev

# Terminal 2 - Frontend
cd client
npm install
npm run dev
```

### 3. Chạy Kiểm thử & Build
```bash
# Backend integration tests (dùng mongodb-memory-server, không cần MongoDB local)
cd server
npm test
npm run build

# Frontend typecheck & production build
cd client
npm run build
```

---

## Hướng dẫn Triển khai (Production)

### 1. MongoDB Atlas
1. Tạo Cluster M0 (Free) trên MongoDB Atlas.
2. Tạo Database User (lưu lại username/password).
3. Vào **Network Access** → thêm `0.0.0.0/0` để Render kết nối được.
4. Lấy Connection String (`MONGODB_URI`).

### 2. Đẩy mã nguồn lên GitHub
```bash
git init
git add .
git commit -m "feat: initial full-stack web todo app"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

### 3. Triển khai Backend lên Render
1. Tạo **New Web Service** kết nối GitHub repo.
2. Cấu hình:
   - **Root Directory:** `server`
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Thêm Environment Variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<MongoDB Atlas URI>`
   - `CLIENT_URL` = `https://<your-frontend>.vercel.app`

### 4. Triển khai Frontend lên Vercel
1. Import GitHub repo vào Vercel.
2. Cấu hình:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
3. Thêm Environment Variable:
   - `VITE_API_URL` = `https://<your-backend>.onrender.com/api`
4. Deploy và quay lại Render cập nhật chính xác `CLIENT_URL` nếu URL Vercel thay đổi.
