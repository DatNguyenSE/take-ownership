import type { Grade, OrderStatus } from '../types';

export const GRADE_LABEL: Record<Grade, string> = {
  A: 'Như mới',
  B: 'Trầy nhẹ',
  C: 'Trầy rõ',
  Parts: 'Lấy linh kiện',
};

export const GRADE_MEANING: Record<Grade, string> = {
  A: 'Gần như không có dấu hiệu sử dụng. Màn hình và vỏ sạch.',
  B: 'Vài vết xước nhỏ khi nhìn gần. Không ảnh hưởng đến việc dùng.',
  C: 'Vết xước hoặc cấn thấy rõ. Máy vẫn hoạt động bình thường.',
  Parts: 'Có bộ phận hỏng. Bán để lấy linh kiện, không dùng như máy hoàn chỉnh.',
};

export const GRADE_SHORT: Record<Grade, string> = {
  A: 'A',
  B: 'B',
  C: 'C',
  Parts: 'Linh kiện',
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn tất',
  Cancelled: 'Đã hủy',
};

export const CATEGORY_FALLBACK: Record<string, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Điện thoại',
  'may-tinh-bang': 'Máy tính bảng',
  'phu-kien': 'Phụ kiện',
};

export const CATEGORIES_WITH_BATTERY = ['laptop', 'dien-thoai', 'may-tinh-bang'];

export function categoryName(slug: string): string {
  return CATEGORY_FALLBACK[slug] ?? slug;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}
