# Kế hoạch Xây dựng Ứng dụng Quản lý Công việc (Web Todo App)

## 1. Overview

Xây dựng ứng dụng web quản lý công việc (**Todo App**) hỗ trợ nhân viên công ty phần mềm tạo, cập nhật, phân loại mức độ ưu tiên, theo dõi thời hạn (deadline), lọc và thống kê tiến độ công việc theo thời gian thực. Giao diện lấy cảm hứng từ layout **Atlas — My Tasks** (sạch sẽ, trực quan, hỗ trợ cả **Kanban Board** lẫn **List View**), ngôn ngữ hiển thị **Tiếng Việt**.

### Quyết định kiến trúc đã chốt (Socratic Gate)
- **Schema Hybrid (1A):** Giữ nguyên `isCompleted: Boolean` đúng đặc tả, bổ sung `status: "todo" | "in_progress" | "completed"` đồng bộ hai chiều với `isCompleted` để hỗ trợ Kanban 4 cột (`Cần làm`, `Đang làm`, `Hoàn thành`, `Quá hạn`).
- **Workspace mở (2A):** Không bắt buộc đăng nhập (vào dùng ngay, tối ưu trải nghiệm demo & chấm bài), hiển thị thông tin workspace cá nhân hóa cục bộ.
- **Monorepo TypeScript (3A):** 1 GitHub repository gồm `client/` (React + Vite + TS + Tailwind CSS) và `server/` (Node.js + Express + TS + Mongoose), dễ trỏ Root Directory khi deploy lên Vercel & Render.
- **Tiếng Việt & Timezone-safe Overdue (4A):** Giao diện Tiếng Việt, deadline lưu chuẩn ISO 8601 (UTC), mặc định giờ `23:59` nếu người dùng chỉ chọn ngày. Task được tính là **Quá hạn** khi `isCompleted === false && deadline < now`.

---

## 2. Project Type

**WEB** (Full-stack Web Application — React SPA Frontend + Express REST API Backend + MongoDB Atlas).

---

## 3. Success Criteria

1. **Đủ 7 nhóm chức năng:** Thêm, Hiển thị danh sách, Cập nhật, Xóa (có xác nhận), Đánh dấu hoàn thành/chưa hoàn thành (2 chiều), Lọc (Tất cả / Đã hoàn thành / Chưa hoàn thành / Ưu tiên cao / Quá hạn + tìm kiếm từ khóa), Thống kê 4 chỉ số (Tổng / Hoàn thành / Chưa hoàn thành / Quá hạn).
2. **Giao diện đầy đủ & thực dụng:** Có Sidebar điều hướng, Khu vực thống kê (KPI Cards), Bộ lọc nhanh + tìm kiếm, Chuyển đổi Kanban / Danh sách, Modal/Form thêm & cập nhật công việc, Modal xác nhận xóa.
3. **Vận hành ổn định với Edge Cases:** Không crash khi API cold-start trên Render, không mất dữ liệu do double-click, xử lý chính xác múi giờ và trạng thái quá hạn theo thời gian thực.
4. **Triển khai Production hoàn chỉnh:** Mã nguồn trên GitHub, Database trên MongoDB Atlas, Backend live trên Render, Frontend live trên Vercel, kết nối thông suốt qua biến môi trường.

---

## 4. Edge Cases & Real-World Scenarios (Phân tích trước khi build)

| Nhóm | Tình huống thực tế / Edge Case | Cách xử lý trong thiết kế |
|------|-------------------------------|---------------------------|
| **Thời gian & Quá hạn** | Task đang quá hạn nhưng người dùng đánh dấu **Hoàn thành** | Task lập tức chuyển sang trạng thái Hoàn thành và **không còn** tính vào số lượng Quá hạn. |
| **Thời gian & Quá hạn** | Đang mở trang web qua mốc `deadline` mà không F5 | Client tự kiểm tra định kỳ (mỗi 60s) để cập nhật badge "Quá hạn" / "Còn X giờ" và đồng bộ lại thống kê. |
| **Thời gian & Quá hạn** | Người dùng nhập deadline trong quá khứ | Cho phép tạo (để ghi nhận việc tồn đọng) nhưng hiện cảnh báo nhẹ màu cam ngay trên form: *"Hạn hoàn thành đã qua — công việc sẽ ở trạng thái Quá hạn"*. |
| **Thời gian & Quá hạn** | Chênh lệch múi giờ giữa trình duyệt (UTC+7) và server Render (UTC) | Lưu `deadline` dạng ISO 8601 UTC trong MongoDB; server tính `overdue` bằng `new Date()` UTC; client format hiển thị theo local timezone (`vi-VN`). |
| **Dữ liệu & Validation** | Nhập `title` toàn khoảng trắng, quá dài (> 150 ký tự), hoặc `priority` sai enum | Validate 2 lớp: Client (React form) + Server (Zod schema), tự động `.trim()`, trả lỗi rõ ràng bằng tiếng Việt (`400 Bad Request`). |
| **Dữ liệu & API** | Truyền `id` sai định dạng MongoDB ObjectId (vd: `/api/tasks/123`) hoặc task đã bị xóa | Middleware kiểm tra `mongoose.Types.ObjectId.isValid(id)` trả `400`, task không tồn tại trả `404` chuẩn hóa JSON, không lộ stack trace. |
| **Trải nghiệm mạng (Render)** | Render Free Tier bị sleep sau 15 phút (cold start 20–50 giây) | Hiển thị **Skeleton Loading** mượt mà + thông báo thân thiện sau 5s (*"Đang đánh thức máy chủ..."*) + tự động retry/timeout hợp lý (`30s`) + endpoint `GET /api/health` để ping giữ ấm. |
| **Thao tác người dùng** | Nhấn liên tục nút "Lưu" hoặc "Xóa" (double-submit) | Disable nút khi `isSubmitting`, dùng optimistic UI có rollback nếu API lỗi, kèm Toast thông báo kết quả. |
| **Đồng bộ Thống kê & Bộ lọc** | Đang bật filter "Chưa hoàn thành", người dùng tick hoàn thành 1 task | Task biến mất mượt khỏi danh sách đang lọc, đồng thời **Khu vực Thống kê** và badge số lượng ở các tab lọc tự động cập nhật ngay lập tức (không bị lệch số). |
| **Tìm kiếm & Lọc kết hợp** | Gõ tìm kiếm nhanh + đổi bộ lọc liên tục (race condition) | Debounce input tìm kiếm (`300ms`) + hủy request cũ bằng `AbortController` để kết quả luôn khớp truy vấn mới nhất. |
| **Bảo mật & Ổn định** | NoSQL injection, CORS, payload quá lớn, thiếu `.env` | `helmet`, `cors` whitelist theo `CLIENT_URL`, giới hạn body `express.json({ limit: '100kb' })`, sanitize query, fail-fast khi khởi động nếu thiếu `MONGODB_URI`. |
| **Hiệu năng & Tiện dụng** | Người dùng làm việc nhanh hàng ngày | Phím tắt `N` (tạo task mới), `/` hoặc `Ctrl+K` (focus ô tìm kiếm), `Esc` (đóng modal), cảnh báo sắp đến hạn (< 24h) bằng màu nhấn rõ ràng, hỗ trợ Responsive mobile. |

---

## 5. Tech Stack

| Lớp | Công nghệ | Lý do lựa chọn |
|-----|-----------|----------------|
| **Frontend** | React 19 + Vite + TypeScript | Khởi động nhanh, type-safe, build nhẹ tối ưu cho Vercel. |
| **Styling & Icons** | Tailwind CSS v4 + `lucide-react` | Tinh gọn, dễ bám sát bố cục Atlas UI (sạch, độ tương phản tốt, không dùng màu tím). |
| **Data Fetching** | Axios + Custom Hooks (hoặc TanStack Query) | Quản lý loading, error, cache invalidation, AbortController gọn gàng. |
| **Backend** | Node.js + Express + TypeScript | Đúng yêu cầu đề bài, tách lớp rõ (`routes → controllers → services → models`). |
| **Validation** | Zod | Xác thực request body & query an toàn, thông báo lỗi tiếng Việt tường minh. |
| **Database** | MongoDB Atlas + Mongoose | Cloud DB miễn phí, schema rõ ràng, hỗ trợ compound index tối ưu filter & aggregation thống kê. |
| **Deployment** | GitHub + Render (Backend) + Vercel (Frontend) | Đúng 100% yêu cầu triển khai, CI/CD tự động khi push lên nhánh `main`. |

---

## 6. Database Schema & API Contract

### 6.1 MongoDB Schema (`Task`)
```ts
{
  _id: ObjectId,                  // Tự động sinh (map sang `id` trong JSON response)
  title: String,                  // required, trim, minlength: 1, maxlength: 150
  description: String,            // default: "", trim, maxlength: 2000
  createdAt: Date,                // timestamps: true (tự động sinh)
  updatedAt: Date,                // timestamps: true
  deadline: Date,                 // required (ISO 8601 UTC)
  priority: "Low" | "Medium" | "High", // required, default: "Medium"
  isCompleted: Boolean,           // required, default: false
  status: "todo" | "in_progress" | "completed" // default: "todo", đồng bộ với isCompleted
}
```
- **Indexes:** `{ isCompleted: 1, deadline: 1 }`, `{ priority: 1 }`, `{ createdAt: -1 }`.
- **Quy tắc đồng bộ:**
  - Khi cập nhật `isCompleted = true` → `status = "completed"`.
  - Khi cập nhật `isCompleted = false` → nếu `status === "completed"` thì chuyển về `"todo"`.
  - Khi cập nhật `status = "completed"` → `isCompleted = true`; các giá trị khác → `isCompleted = false`.

### 6.2 REST API Endpoints (`/api`)
| Method | Endpoint | Chức năng |
|--------|----------|-----------|
| `GET` | `/api/health` | Kiểm tra trạng thái server & kết nối MongoDB (hỗ trợ Render health check). |
| `GET` | `/api/tasks` | Lấy danh sách task. Hỗ trợ query: `filter` (`all` \| `completed` \| `incomplete` \| `high` \| `overdue`), `priority`, `search`, `sort` (`deadline_asc` \| `created_desc` \| `priority_desc`). |
| `GET` | `/api/tasks/stats` | Trả về thống kê bằng MongoDB Aggregation: `{ total, completed, incomplete, overdue, inProgress, dueSoon }`. |
| `GET` | `/api/tasks/:id` | Chi tiết 1 công việc. |
| `POST` | `/api/tasks` | Tạo công việc mới (validate Zod). |
| `PUT` | `/api/tasks/:id` | Cập nhật nội dung công việc (`title`, `description`, `deadline`, `priority`, `status`, `isCompleted`). |
| `PATCH` | `/api/tasks/:id/toggle` | Đảo trạng thái hoàn thành (`isCompleted: !isCompleted`) nhanh trong 1 click. |
| `DELETE` | `/api/tasks/:id` | Xóa công việc khỏi MongoDB. |

---

## 7. File Structure

```text
Tuan7-Buoi2/
├── web-todo-app.md                # File kế hoạch này
├── README.md                      # Hướng dẫn cài đặt, biến môi trường & deploy
├── .gitignore
├── server/                        # Backend (Deploy lên Render, Root Dir: server)
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── index.ts               # Entry point, kết nối DB & start server
│       ├── app.ts                 # Cấu hình Express, CORS, Helmet, Routes, Error handler
│       ├── config/
│       │   ├── env.ts             # Validate biến môi trường bằng Zod
│       │   └── db.ts              # Kết nối MongoDB Atlas + retry/graceful shutdown
│       ├── models/
│       │   └── task.model.ts      # Mongoose Schema, Indexes, JSON transform
│       ├── validators/
│       │   └── task.validator.ts  # Zod schemas cho Create/Update/Query
│       ├── services/
│       │   └── task.service.ts    # Business logic, filter, aggregation stats
│       ├── controllers/
│       │   └── task.controller.ts # Request/Response handling
│       ├── routes/
│       │   └── task.routes.ts     # Định nghĩa route RESTful
│       └── middlewares/
│           ├── error.middleware.ts    # Centralized error handler
│           └── validate.middleware.ts # ObjectId & Zod validator middleware
└── client/                        # Frontend (Deploy lên Vercel, Root Dir: client)
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── vercel.json                # SPA rewrite rules cho Vercel
    ├── .env.example
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── index.css              # Tailwind v4 + design tokens
        ├── types/
        │   └── task.ts            # TypeScript interfaces khớp Backend
        ├── services/
        │   └── taskApi.ts         # Axios instance, interceptors, CRUD & stats calls
        ├── hooks/
        │   ├── useTasks.ts        # Fetch, filter, debounce search, optimistic toggle
        │   └── useKeyboardShortcuts.ts # Phím tắt N, Ctrl+K, Esc
        ├── utils/
        │   └── date.ts            # Format ngày giờ vi-VN, tính overdue/dueSoon
        └── components/
            ├── layout/
            │   ├── Sidebar.tsx        # Menu trái gọn gàng kiểu Atlas (Tổng quan, Công việc, Quá hạn...)
            │   └── TopBar.tsx         # Tìm kiếm nhanh, nút "+ Tạo công việc", workspace profile
            ├── stats/
            │   └── StatsBar.tsx       # 4 thẻ thống kê (Tổng, Hoàn thành, Chưa làm, Quá hạn)
            ├── filters/
            │   └── FilterBar.tsx      # Bộ lọc 5 chế độ + lọc ưu tiên + sắp xếp + đổi view Kanban/List
            ├── tasks/
            │   ├── KanbanBoard.tsx    # 4 cột: Cần làm, Đang làm, Hoàn thành, Quá hạn
            │   ├── TaskListView.tsx   # Dạng bảng/danh sách chi tiết (hiện đủ ngày tạo, deadline...)
            │   ├── TaskCard.tsx       # Thẻ công việc có checkbox, badge ưu tiên, cảnh báo deadline
            │   ├── TaskFormModal.tsx  # Form dùng chung cho Thêm & Cập nhật + validation
            │   └── DeleteConfirmModal.tsx # Hộp thoại xác nhận xóa
            └── common/
                ├── Toast.tsx          # Thông báo thành công/lỗi
                └── EmptyState.tsx     # Trạng thái trống & Skeleton loading / Cold-start banner
```

---

## 8. Task Breakdown

| ID | Task | Agent | Skills | Priority | Dependencies | INPUT → OUTPUT → VERIFY |
|----|------|-------|--------|----------|--------------|-------------------------|
| **T1** | Khởi tạo cấu trúc Monorepo (`server/`, `client/`, `.gitignore`, `.env.example`) | `backend-specialist` | `app-builder`, `clean-code` | P0 | None | **IN:** Root folder trống → **OUT:** `server/package.json`, `client/package.json`, tsconfig chuẩn → **VERIFY:** `npm install` thành công ở cả 2 thư mục. |
| **T2** | Thiết kế Database Schema, Indexes & kết nối MongoDB Atlas | `database-architect` | `database-design` | P0 | T1 | **IN:** Spec bảng Task + quyết định 1A → **OUT:** `task.model.ts`, `db.ts`, `env.ts` → **VERIFY:** Kết nối MongoDB Atlas log thành công, `schema_validator` pass. |
| **T3** | Xây dựng Backend API CRUD, Filter, Stats Aggregation & Validation | `backend-specialist` | `api-patterns`, `nodejs-best-practices` | P1 | T2 | **IN:** Schema Task & 7 chức năng → **OUT:** `task.validator.ts`, `task.service.ts`, `task.controller.ts`, `task.routes.ts`, `error.middleware.ts` → **VERIFY:** Test đủ `POST/GET/PUT/PATCH/DELETE` + `/stats` + edge cases (invalid ID, empty title) trả HTTP status chuẩn. |
| **T4** | Xây dựng Design System & Layout chính (Atlas-inspired, Tiếng Việt) | `frontend-specialist` | `frontend-design`, `tailwind-patterns` | P2 | T1 | **IN:** Ảnh mẫu Atlas + quyết định 4A → **OUT:** `index.css`, `Sidebar.tsx`, `TopBar.tsx`, `StatsBar.tsx`, `FilterBar.tsx` → **VERIFY:** Giao diện sáng rõ, responsive desktop/mobile, không dùng màu tím. |
| **T5** | Xây dựng API client, Custom Hooks & Views (Kanban + List) | `frontend-specialist` | `frontend-architecture`, `nextjs-react-expert` | P2 | T3, T4 | **IN:** REST API endpoints → **OUT:** `taskApi.ts`, `useTasks.ts`, `KanbanBoard.tsx`, `TaskListView.tsx`, `TaskCard.tsx`, `EmptyState.tsx` → **VERIFY:** Hiển thị đủ tên, ngày tạo, deadline, ưu tiên, trạng thái; đổi qua lại Kanban/List mượt. |
| **T6** | Xây dựng Form Thêm/Cập nhật, Xác nhận Xóa, Đánh dấu Hoàn thành & Phím tắt | `frontend-specialist` | `frontend-design`, `clean-code` | P2 | T5 | **IN:** UI views + API mutations → **OUT:** `TaskFormModal.tsx`, `DeleteConfirmModal.tsx`, `Toast.tsx`, `useKeyboardShortcuts.ts` → **VERIFY:** Thêm/Sửa/Xóa/Toggle hoàn thành cập nhật ngay danh sách + thống kê; có cảnh báo deadline quá khứ & anti double-submit. |
| **T7** | Kiểm thử toàn diện Backend & Frontend (Unit/Integration + Edge Cases) | `test-engineer` | `testing-patterns`, `webapp-testing` | P3 | T3, T6 | **IN:** Hệ thống hoàn chỉnh → **OUT:** Bộ test API (Vitest/Supertest hoặc script test) + kiểm thử E2E luồng CRUD/Filter/Stats/Overdue → **VERIFY:** 100% test case & edge case pass. |
| **T8** | Cấu hình triển khai Production (GitHub, MongoDB Atlas, Render, Vercel) | `devops-engineer` | `deployment-procedures` | P3 | T7 | **IN:** App đã chạy ổn định local → **OUT:** `vercel.json`, `README.md` (hướng dẫn chi tiết setup env cho Render & Vercel), build production không lỗi → **VERIFY:** `npm run build` pass ở cả `client/` và `server/`, sẵn sàng deploy live. |

---

## 9. Deployment Plan (Render + Vercel + MongoDB Atlas)

1. **MongoDB Atlas:** Tạo Cluster M0 (Free), tạo Database User, cấu hình Network Access (`0.0.0.0/0` để Render kết nối được), lấy `MONGODB_URI`.
2. **GitHub:** Đẩy toàn bộ monorepo lên repository công khai/riêng tư (tạo nhánh feature khi phát triển lớn, merge vào `main` trước khi deploy).
3. **Render (Backend Web Service):**
   - Root Directory: `server`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Environment Variables: `MONGODB_URI`, `PORT=5000`, `CLIENT_URL=https://<your-vercel-app>.vercel.app`, `NODE_ENV=production`
   - Health Check Path: `/api/health`
4. **Vercel (Frontend):**
   - Root Directory: `client`
   - Framework Preset: `Vite`
   - Environment Variables: `VITE_API_URL=https://<your-render-service>.onrender.com/api`

---

## 10. Phase X: Final Verification Checklist

### Build & Type Check
- [x] `cd server && npm run build` (TypeScript compile không lỗi)
- [x] `cd client && npm run build` (Vite + TypeScript build không lỗi)

### Automated Scripts & Integration Tests
- [x] Backend Integration Tests (`cd server && npm test` — 4/4 passed với `mongodb-memory-server`)
- [x] Security Scan: `python .agents/skills/vulnerability-scanner/scripts/security_scan.py .` (`[OK] SECURE`, 0 findings)
- [x] UX Audit: `python .agents/skills/frontend-design/scripts/ux_audit.py ./client` (`STATUS: PASS`)

### Deployment Verification (Sau khi cấu hình MongoDB Atlas, Render & Vercel)
- [ ] Thêm `MONGODB_URI` vào `server/.env` (local) hoặc Render Environment Variables
- [ ] Đẩy mã nguồn lên GitHub
- [ ] Deploy Backend lên Render (Root Directory: `server`)
- [ ] Deploy Frontend lên Vercel (Root Directory: `client`, `VITE_API_URL`)
- [ ] Kiểm thử End-to-End trên môi trường Production

## ✅ PHASE X LOCAL VERIFICATION COMPLETE
- TypeScript Build (`server` + `client`): ✅ Pass
- Integration Tests (`server`): ✅ 4/4 Pass
- Security Scan: ✅ 0 findings (`[OK] SECURE`)
- UX Audit: ✅ Pass
- Date: 2026-12-26
