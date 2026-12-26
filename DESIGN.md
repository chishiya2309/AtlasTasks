---
version: alpha
name: Atlas Tasks VN
description: Clean, high-clarity task management workspace inspired by Atlas My Tasks, tailored for Vietnamese software teams with Kanban and List views.
colors:
  primary: "#2563EB"
  primary-hover: "#1D4ED8"
  primary-soft: "#EFF6FF"
  surface: "#FFFFFF"
  surface-subtle: "#F8FAFC"
  surface-muted: "#F1F5F9"
  border: "#E2E8F0"
  border-strong: "#CBD5E1"
  on-surface: "#0F172A"
  on-surface-muted: "#475569"
  on-surface-subtle: "#64748B"
  status-todo: "#0F172A"
  status-in-progress: "#2563EB"
  status-completed: "#059669"
  status-completed-soft: "#ECFDF5"
  status-overdue: "#DC2626"
  status-overdue-soft: "#FEF2F2"
  priority-low: "#0284C7"
  priority-low-soft: "#F0F9FF"
  priority-medium: "#D97706"
  priority-medium-soft: "#FFFBEB"
  priority-high: "#DC2626"
  priority-high-soft: "#FEF2F2"
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.01em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.2
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
  mono-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
rounded:
  sm: 6px
  md: 10px
  lg: 14px
  xl: 18px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: 10px
  task-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  kanban-column:
    backgroundColor: "{colors.surface-subtle}"
    rounded: "{rounded.xl}"
    padding: 12px
---

# Atlas Tasks VN

## Overview
A focused, distraction-free task management web application for software engineering teams. Designed around the Atlas "My Tasks" visual language: crisp daylight surfaces, clear status differentiation (To Do, In Progress, Completed, Overdue), high contrast Vietnamese typography, and effortless switching between Kanban Board and List views.

## Colors
- **Primary (`#2563EB`)**: Cobalt Blue for primary actions ("+ Tạo công việc"), active navigation, and the In Progress status column.
- **Surfaces (`#FFFFFF` / `#F8FAFC` / `#F1F5F9`)**: Layered cool-slate surfaces that separate sidebar, canvas, Kanban columns, and task cards without heavy drop shadows.
- **Semantic Statuses**:
  - **To Do (`#0F172A`)**: Deep slate ink pill.
  - **In Progress (`#2563EB`)**: Cobalt blue pill.
  - **Completed (`#059669` / `#ECFDF5`)**: Emerald green for finished tasks.
  - **Overdue (`#DC2626` / `#FEF2F2`)**: Crimson red for past-due incomplete tasks.
- **Priority Badges**: Low (Sky `#0284C7`), Medium (Amber `#D97706`), High (Crimson `#DC2626`).
- **Strict Exclusion**: Zero purple, violet, or indigo tones anywhere in the UI.

## Typography
- **Plus Jakarta Sans**: Modern geometric sans-serif with clean Vietnamese diacritic rendering for headings, task titles, buttons, and body copy.
- **JetBrains Mono**: Tabular figures for counts, deadlines, and keyboard shortcut hints (`N`, `Ctrl+K`).

## Layout
- **App Shell**: Fixed 248px left sidebar (collapsible drawer on mobile) + sticky 64px top bar + scrollable main workspace.
- **Top-to-bottom rhythm**: Page header with primary CTA → 4-column KPI Statistics bar → Filter/Search/View-toggle toolbar → Kanban 4-column board (or detailed List table).

## Elevation & Depth
- Primarily border-driven hierarchy (`1px solid #E2E8F0`) with subtle tinted shadows (`0 1px 2px rgba(15, 23, 42, 0.04)`) on cards and `0 20px 40px -12px rgba(15, 23, 42, 0.16)` on modals.

## Shapes
- Consistent rounded scale: `14px` for cards/columns, `10px` for buttons and inputs, `9999px` (pill) for status & priority badges.

## Components
- **StatsBar**: 4 interactive KPI cards (Tổng công việc, Hoàn thành, Chưa hoàn thành, Quá hạn) that double as quick filters.
- **TaskCard**: Displays completion checkbox, title, optional description snippet, formatted deadline with relative urgency indicator ("Còn 3 giờ" / "Quá hạn 2 ngày"), priority pill, and quick Edit/Delete/Status actions.
- **TaskFormModal**: Accessible dialog for Create & Edit with inline validation, past-deadline warning banner, and disabled submit state during network requests.
- **DeleteConfirmModal**: Clear confirmation dialog naming the exact task being deleted.

## Do's and Don'ts
- **Do** maintain WCAG AA contrast (4.5:1+) on all text, badges, and buttons.
- **Do** provide skeleton loading states and a friendly Render cold-start notice if initial fetch exceeds 4 seconds.
- **Don't** use purple/violet accents or placeholder-as-label inputs.
- **Don't** let primary CTA button text wrap onto two lines on desktop.
