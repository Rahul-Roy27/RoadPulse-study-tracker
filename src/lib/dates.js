export const day = (d = new Date()) =>
  new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export const shift = (s, n) => {
  const d = new Date(s + 'T12:00');
  d.setDate(d.getDate() + n);
  return day(d);
};

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const getCurrentWeek = (weeks) =>
  weeks.findLast((w) => w.start <= day()) || weeks[0];

export const HEATMAP_START = '2027-01-10';
export const HEATMAP_END = '2027-05-31';
export const HEATMAP_DAY_LABELS = ['Sun', '', 'Tue', '', 'Thu', '', 'Sat'];
const MONTH_LABELS = new Map([
  [0, 'Jan'],
  [4, 'Feb'],
  [8, 'Mar'],
  [12, 'Apr'],
  [16, 'May'],
]);

export function buildHeatmapWeeks(startDate = HEATMAP_START, totalCols = 21, endDate = HEATMAP_END, customMonths = null) {
  const weeks = [];
  let cursor = startDate;
  for (let col = 0; col < totalCols; col++) {
    const days = [];
    let monthLabel = customMonths ? (customMonths.get(col) || '') : (MONTH_LABELS.get(col) || '');
    for (let row = 0; row < 7; row++) {
      if (customMonths && row === 0 && !monthLabel && (col === 0 || cursor.slice(0, 7) !== shift(cursor, -7).slice(0, 7))) {
        const dt = new Date(cursor + 'T12:00');
        monthLabel = dt.toLocaleDateString('en-US', { month: 'short' });
      }
      days.push(endDate && cursor > endDate ? null : cursor);
      cursor = shift(cursor, 1);
    }
    weeks.push({ col, month: monthLabel, days });
  }
  return weeks;
}
