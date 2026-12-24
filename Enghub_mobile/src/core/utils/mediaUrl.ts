import { API_BASE_URL } from '@/src/core/api/apiClient';

/**
 * Chuẩn hóa URL media (audio/image) từ backend để chạy ổn trên Android emulator,
 * thiết bị thật qua LAN, iOS (ATS https), và Web.
 */
export function resolveMediaUrl(rawUrl?: string | null): string {
  if (!rawUrl) return '';
  let finalUrl = rawUrl.trim();
  if (!finalUrl) return '';

  // Xử lý URL dạng protocol-relative (vd: //ssl.gstatic.com/...)
  if (finalUrl.startsWith('//')) {
    finalUrl = `https:${finalUrl}`;
  }

  const baseUrl = API_BASE_URL.replace(/\/enghub$/, '');

  if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
    finalUrl = finalUrl.startsWith('/') ? `${baseUrl}${finalUrl}` : `${baseUrl}/${finalUrl}`;
  }

  if (finalUrl.includes('localhost') || finalUrl.includes('127.0.0.1')) {
    finalUrl = finalUrl.replace(/https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, baseUrl);
  }

  if (finalUrl.startsWith('http://') && finalUrl.includes('cloudinary.com')) {
    finalUrl = finalUrl.replace('http://', 'https://');
  }

  return encodeURI(finalUrl);
}
