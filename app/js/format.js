export const WON = new Intl.NumberFormat('ko-KR');

export function won(value, signed = false) {
  const number = Number(value) || 0;
  const sign = number < 0 ? '−' : signed && number > 0 ? '+' : '';
  return `${sign}${WON.format(Math.abs(number))}원`;
}

export function number(value) {
  return WON.format(Number(value) || 0);
}

export function percent(value, digits = 0) {
  return `${(Number(value) || 0).toFixed(digits)}%`;
}

export function shortDate(date) {
  const [, month, day] = String(date).split('-').map(Number);
  return `${month}월 ${day}일`;
}

export function isoDate(date) {
  return String(date).replaceAll('-', '.');
}

export function monthLabel(month) {
  const [year, number] = month.split('-').map(Number);
  return `${year}년 ${number}월`;
}

export function shiftMonth(month, offset) {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
}

export function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}
