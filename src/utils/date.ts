/** Date du jour au format ISO (AAAA-MM-JJ), en heure locale. */
export const todayIso = (): string => toIsoDate(new Date());

export const toIsoDate = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
};

export const shiftIsoDate = (iso: string, days: number): string => {
  const [year = 1970, month = 1, day = 1] = iso.split('-').map(Number);
  return toIsoDate(new Date(year, month - 1, day + days));
};

/** Ex. « mardi 15 décembre 2026 ». */
export const formatLongDate = (iso: string): string => {
  const [year = 1970, month = 1, day = 1] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};
