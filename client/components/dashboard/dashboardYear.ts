/** Years shown as tabs on the dashboard. */
export const DASHBOARD_YEARS = [2026, 2027];

/** The ?year= from the URL, if it's one of the tabs; otherwise the first tab. */
export const parseDashboardYear = (value: string | null): number => {
  const year = Number(value);
  return DASHBOARD_YEARS.includes(year) ? year : DASHBOARD_YEARS[0];
};
