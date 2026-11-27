export const WON = new Intl.NumberFormat('ko-KR');

export function won(value, signed = false) {
  const number = Number(value) || 0;
  const sign = number < 0 ? '−' : signed && number > 0 ? '+' : '';
  return `${sign}${WON.format(Math.abs(number))}원`;
}

export function number(value) {
  return WON.format(Number(value) || 0);
}

export function compactWon(value) {
  const amount = Math.abs(Number(value) || 0);
  if (amount >= 100000000) return `${(amount / 100000000).toFixed(1).replace('.0', '')}억`;
  if (amount >= 10000) return `${WON.format(Math.round(amount / 10000))}만`;
  return WON.format(amount);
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
  const [year, value] = month.split('-').map(Number);
  return `${year}년 ${value}월`;
}

export function shiftMonth(month, offset) {
  const [year, value] = month.split('-').map(Number);
  return new Date(Date.UTC(year, value - 1 + offset, 1)).toISOString().slice(0, 7);
}

export function daysInMonth(month) {
  const [year, value] = month.split('-').map(Number);
  return new Date(Date.UTC(year, value, 0)).getUTCDate();
}

export function weekdayOf(date) {
  return ['일', '월', '화', '수', '목', '금', '토'][new Date(`${date}T00:00:00Z`).getUTCDay()];
}

export function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

export function dayOf(date) {
  return Number(String(date).slice(-2));
}
