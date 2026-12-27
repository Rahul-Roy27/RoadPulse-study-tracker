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
