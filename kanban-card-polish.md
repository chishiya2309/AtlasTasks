# Kế hoạch Tinh chỉnh Bố cục Thẻ Kanban (`TaskCard`)

## 1. Overview

Khắc phục triệt để tình trạng các thẻ công việc trên bảng Kanban có chiều cao không đồng đều, tiêu đề bị bóp hẹp xuống 5–6 dòng, và các nhãn thời gian (`Còn 4 giờ`, `Quá hạn 2 ngày`, `Đã hoàn thành`) cùng ngày tháng bị rớt chữ xuống dòng.

### Quyết định đã chốt (Socratic Gate)
- **1A — Đưa nút Sửa/Xóa xuống footer:** Giải phóng 100% chiều rộng phía trên cho tiêu đề công việc; đặt 2 nút Sửa/Xóa gọn gàng bên phải dropdown đổi trạng thái ở hàng footer.
- **2A — Đồng đều chiều cao & không rớt dòng badge:** Tiêu đề tối đa 2 dòng (`line-clamp-2 min-h-[2.5rem]` kèm `title` tooltip), mô tả tối đa 2 dòng (`line-clamp-2 min-h-[2.25rem]`), định dạng ngày gọn `dd/MM/yyyy` (`26/12/2026`), và áp dụng `whitespace-nowrap shrink-0` cho toàn bộ nhãn thời gian & mức ưu tiên.

---

## 2. Project Type

**WEB** (Frontend UI Refinement — React + TypeScript + Tailwind CSS v4).

---

## 3. Success Criteria

1. Tất cả các thẻ Kanban trong cùng hàng/cột có **chiều cao đồng đều** (không còn thẻ cao thẻ thấp do độ dài tiêu đề/mô tả).
2. Tiêu đề chiếm đủ chiều ngang thẻ, tối đa 2 dòng gọn gàng (hover hiện tên đầy đủ).
3. Nhãn `Còn 4 giờ`, `Quá hạn 2 ngày`, `Đã hoàn thành`, `Ngày mai` và ngày `26/12/2026` luôn hiển thị **trên đúng 1 dòng**, không bao giờ bị gãy chữ.
4. Nút Sửa / Xóa dễ bấm trên cả Desktop và Mobile, build TypeScript & Vite pass 0 lỗi.

---

## 4. Tech Stack & Affected Files

- **Stack:** React 19, TypeScript, Tailwind CSS v4, `@phosphor-icons/react`.
- **File cần chỉnh sửa:**
  - `client/src/utils/date.ts` — cập nhật `formatShortDate()` sang định dạng gọn `dd/MM/yyyy` (`26/12/2026`).
  - `client/src/components/tasks/TaskCard.tsx` — tái cấu trúc 4 tầng bố cục thẻ đồng đều (`Header → Description → Meta/Badges → Footer Actions`).

---

## 5. Task Breakdown

| ID | Task | Agent | Skills | Priority | Dependencies | INPUT → OUTPUT → VERIFY |
|----|------|-------|--------|----------|--------------|-------------------------|
| **T1** | Rút gọn định dạng ngày trên thẻ sang `dd/MM/yyyy` | `frontend-specialist` | `clean-code` | P0 | None | **IN:** `formatShortDate()` trả về `26 thg 12, 2026` → **OUT:** `client/src/utils/date.ts` trả về `26/12/2026` → **VERIFY:** Mọi ngày trên thẻ hiển thị đúng 10 ký tự, không gãy dòng. |
| **T2** | Tái cấu trúc `TaskCard.tsx` (1A + 2A) | `frontend-specialist` | `frontend-design`, `tailwind-patterns` | P0 | T1 | **IN:** `TaskCard.tsx` hiện tại → **OUT:** Bố cục 4 tầng: (1) Checkbox + Title `flex-1 line-clamp-2 min-h-[2.5rem]`; (2) Description `line-clamp-2 min-h-[2.25rem]`; (3) Ngày `whitespace-nowrap` + Badge thời gian `whitespace-nowrap shrink-0` + Badge ưu tiên `whitespace-nowrap shrink-0`; (4) Footer gồm Dropdown trạng thái + nút Sửa/Xóa → **VERIFY:** Các thẻ đồng đều chiều cao, `Còn 4 giờ` nằm gọn trên 1 dòng. |
| **T3** | Build kiểm tra TypeScript & UX Audit | `frontend-specialist` | `lint-and-validate`, `frontend-design` | P1 | T2 | **IN:** Code đã sửa → **OUT:** Build bundle sạch → **VERIFY:** `cd client && npm run build` exit 0 và `ux_audit.py` pass. |

---

## 6. Phase X: Final Verification Checklist

- [x] `cd client && npm run build` thành công (0 lỗi TS/Vite)
- [x] `python .agents/skills/frontend-design/scripts/ux_audit.py ./client` pass (`STATUS: PASS`)

## ✅ PHASE X COMPLETE
- Client Build: ✅ Pass
- UX Audit: ✅ Pass
- Date: 2026-12-26
