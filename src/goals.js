// Försäljning räknas i hela dollar som i karriärsparningen. En tittarandel
// strax under 50 % får däremot aldrig visas som en seger.
export const audienceMet = (s) => !s.boss || s.share >= 50;
export const viewerPercent = (s) => Math.floor(s.share * 10) / 10;
export const quickGoals = [15000, 20000, 25000];

export function showGoal(s, goals) {
  const sales = Math.round(s.money);
  const target = goals[0];
  const remaining = Math.max(0, target - sales);
  const viewers = audienceMet(s);
  const won = remaining === 0 && viewers;
  return {
    sales,
    target,
    remaining,
    viewers,
    won,
    stars: won ? goals.filter((n) => sales >= n).length : 0,
    percent: Math.min(100, (100 * sales) / target),
  };
}
