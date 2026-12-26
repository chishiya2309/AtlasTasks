import { connectDatabase, disconnectDatabase } from '../config/db';
import { TaskModel } from '../models/task.model';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function buildSampleTasks() {
  const now = Date.now();

  return [
    {
      title: 'Sửa lỗi đăng nhập OAuth trên môi trường Staging',
      description:
        'Kiểm tra lại callback URL và token refresh khi user đăng nhập bằng Google trên trình duyệt Safari.',
      deadline: new Date(now - 2 * DAY_MS), // Quá hạn 2 ngày
      priority: 'High' as const,
      status: 'todo' as const,
      isCompleted: false,
    },
    {
      title: 'Cập nhật tài liệu API cho Sprint 12',
      description:
        'Bổ sung ví dụ request/response cho endpoint /api/tasks/stats và mã lỗi validation 400.',
      deadline: new Date(now - 5 * HOUR_MS), // Quá hạn 5 giờ
      priority: 'Medium' as const,
      status: 'in_progress' as const,
      isCompleted: false,
    },
    {
      title: 'Tối ưu truy vấn thống kê MongoDB Aggregation',
      description:
        'Kiểm tra compound index { isCompleted: 1, deadline: 1 } bằng explain() để đảm bảo không full collection scan.',
      deadline: new Date(now + 4 * HOUR_MS), // Sắp đến hạn (< 24h)
      priority: 'High' as const,
      status: 'in_progress' as const,
      isCompleted: false,
    },
    {
      title: 'Review Pull Request giao diện Kanban Board',
      description:
        'Kiểm tra responsive trên mobile, phím tắt N / Ctrl+K và trạng thái loading skeleton.',
      deadline: new Date(now + 18 * HOUR_MS), // Sắp đến hạn (< 24h)
      priority: 'Medium' as const,
      status: 'in_progress' as const,
      isCompleted: false,
    },
    {
      title: 'Thiết kế kịch bản kiểm thử E2E luồng CRUD',
      description:
        'Viết checklist kiểm thử Thêm, Sửa, Xóa, Lọc 5 chế độ và đồng bộ số liệu thống kê.',
      deadline: new Date(now + 2 * DAY_MS),
      priority: 'High' as const,
      status: 'todo' as const,
      isCompleted: false,
    },
    {
      title: 'Dọn dẹp biến môi trường và cấu hình CORS Production',
      description:
        'Đảm bảo CLIENT_URL trên Render khớp chính xác domain Vercel và không commit file .env lên GitHub.',
      deadline: new Date(now + 5 * DAY_MS),
      priority: 'Low' as const,
      status: 'todo' as const,
      isCompleted: false,
    },
    {
      title: 'Khởi tạo Cluster MongoDB Atlas & phân quyền User',
      description:
        'Tạo cluster M0 miễn phí, cấp quyền readWrite cho database todo_app và mở IP truy cập cho Render.',
      deadline: new Date(now - 3 * DAY_MS), // Edge case: deadline đã qua NHƯNG đã hoàn thành → không tính Quá hạn
      priority: 'High' as const,
      status: 'completed' as const,
      isCompleted: true,
    },
    {
      title: 'Triển khai Frontend React lên Vercel',
      description:
        'Cấu hình Root Directory = client, thêm VITE_API_URL trỏ về Render và kiểm tra SPA rewrite.',
      deadline: new Date(now + 1 * DAY_MS),
      priority: 'Low' as const,
      status: 'completed' as const,
      isCompleted: true,
    },
  ];
}

async function seed() {
  const shouldReset = process.argv.includes('--reset');

  await connectDatabase();

  if (shouldReset) {
    const deleted = await TaskModel.deleteMany({});
    console.log(`Cleared ${deleted.deletedCount} existing tasks.`);
  }

  const samples = buildSampleTasks();
  const inserted = await TaskModel.insertMany(samples);

  console.log(`Inserted ${inserted.length} sample tasks successfully!`);
  console.log('Expected stats (if DB was empty): total=8, completed=2, incomplete=6, overdue=2, dueSoon=2');

  await disconnectDatabase();
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
