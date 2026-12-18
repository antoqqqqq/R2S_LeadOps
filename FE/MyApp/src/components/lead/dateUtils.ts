const pad = (n: number) => String(n).padStart(2, '0');

export const formatDate = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
export const formatTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Số ngày lịch từ `b` đến `a` (a - b). Âm = a nằm trước b. */
export const dayDiff = (a: Date, b: Date) =>
  Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86400000);

/** "Hôm nay 14:30", "Hôm qua 09:00", còn lại "dd/MM/yyyy HH:mm". */
export function formatWhen(d: Date, now: Date = new Date()) {
  const diff = dayDiff(d, now);
  if (diff === 0) return `Hôm nay ${formatTime(d)}`;
  if (diff === -1) return `Hôm qua ${formatTime(d)}`;
  return `${formatDate(d)} ${formatTime(d)}`;
}

/** 1500000 → "1.500.000 ₫" */
export function formatMoney(n: number) {
  return `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} ₫`;
}
