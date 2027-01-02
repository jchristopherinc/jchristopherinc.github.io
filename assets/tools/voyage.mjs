// A pepper ship from Muziris to Rome. Days at sea follow Pliny, Natural History 6.26, where he gives them.
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const STARTS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]; const YEAR = 365; const mod = (day) => ((day % YEAR) + YEAR) % YEAR;
export const dayOf = (month) => STARTS[month]; // month is 0 to 11
export const date = (day) => { const d = Math.floor(mod(day)); let m = 11; while (STARTS[m] > d) m--; return `${d - STARTS[m] + 1} ${MONTHS[m]}`; };
// Where the wind over the Arabian Sea blows towards, as a rough month-by-month picture.
export const wind = (day) => { const m = MONTHS.indexOf(date(day).split(' ')[1]); return m >= 5 && m <= 8 ? 'india' : m >= 10 || m <= 2 ? 'arabia' : 'fickle'; };
const until = (day, open, close) => { const d = mod(day); const inside = open <= close ? d >= open && d <= close : d >= open || d <= close; return inside ? 0 : mod(open - d); };
// The monsoon must still be blowing at the end of a 40-day crossing, so the window to leave closes in mid February.
export const waitForMonsoon = (day) => until(day, STARTS[10], 44);
export const waitForMediterranean = (day) => until(day, 68, 314); // 10 March to 11 November, after Vegetius
export function voyage(month) {
  if (!Number.isInteger(month) || month < 0 || month > 11) throw new RangeError('month must be a whole number from 1 to 12.');
  let day = dayOf(month); const start = day; const legs = []; const add = (kind, place, days, say) => { if (days) legs.push({ kind, place, days, from: day, say }); day += days; };
  add('wait', 'muziris', waitForMonsoon(day), wind(day) === 'arabia' ? 'Too late to go. The wind would turn before you got across, so you wait for the next one.' : 'Stuck at Muziris, waiting for the wind to turn.');
  add('sail', 'sea', 40, 'Across the open Arabian Sea with the wind behind you.'); add('sail', 'red', 30, 'Up the Red Sea to Berenike.');
  add('walk', 'desert', 12, 'Camels across the desert, mostly by night.'); add('sail', 'nile', 12, 'Down the Nile to Alexandria.');
  add('wait', 'alexandria', waitForMediterranean(day), 'Stuck in Alexandria. Few captains risk the Mediterranean in winter.'); add('sail', 'med', 63, 'To Rome, against the wind most of the way.');
  return { start, end: day, days: day - start, waiting: legs.filter((l) => l.kind === 'wait').reduce((sum, l) => sum + l.days, 0), legs };
}
// Rough coastlines as [longitude, latitude], drawn by eye for this map.
export const SEAS = [
  [[43.3, 12.6], [45, 12.8], [49, 14.5], [52.2, 15.6], [54, 17], [57.8, 19], [59.8, 22.5], [58.6, 23.6], [56.4, 26.2], [57, 26.9], [59, 25.5], [61.6, 25.1], [66.7, 24.8], [68.5, 23.3], [69, 22.2], [70.4, 20.9], [72, 21.2], [72.6, 20], [72.8, 19], [73.8, 15.5], [74.8, 12.9], [76.2, 10.2], [77.5, 8.1], [78.2, 9], [79.3, 10.3], [79.9, 12], [80.3, 13.5], [82, 16], [83, 16], [83, 3], [46, 3], [49, 7], [51.1, 10.4], [51.2, 11.8], [47, 11.2], [43.3, 11.5]],
  [[56.4, 26.2], [54, 24.2], [51.5, 24.5], [51.5, 25.9], [50.2, 26.5], [48, 29.5], [49, 30.2], [51, 28.5], [54, 26.6], [57, 26.9]],
  [[43.3, 12.6], [42.7, 15.5], [41, 18], [39, 21.5], [37, 24.5], [35, 28], [34.3, 28], [32.6, 29.9], [33.6, 27.5], [35.5, 23.9], [37.2, 21], [37.5, 18.8], [39.5, 15.5], [41.5, 13.8], [43.3, 11.5]],
  [[7, 43.6], [8.9, 44.4], [10.3, 43.5], [12.2, 41.8], [14.2, 40.8], [15.7, 40], [16, 38.5], [16.1, 37.9], [17.1, 39], [16.6, 39.8], [18.4, 39.9], [17, 41], [16, 41.9], [14, 42.6], [12.4, 44.2], [12.4, 45.4], [13.8, 45.6], [15, 44.3], [17.5, 43], [19.4, 41.8], [19.4, 40.4], [20.8, 38.8], [21.3, 37.5], [21.8, 36.8], [23, 36.5], [24, 37.8], [23, 39.2], [22.8, 40.4], [25, 40.9], [26.2, 40.2], [26.8, 39], [27.3, 37], [28.2, 36.7], [30.5, 36.6], [32.5, 36.1], [34.5, 36.7], [36, 36.6], [35.8, 35], [34.9, 32.5], [34.2, 31.3], [32.3, 31.2], [30, 31.2], [27, 31.2], [23.2, 32.3], [20, 32.6], [20, 30.8], [18, 30.4], [15.3, 32.2], [11.5, 33.2], [10.2, 34.3], [11, 36.9], [7, 37]],
  [[28, 43.5], [28, 41.8], [31.5, 41.3], [36, 41.7], [41.5, 41.5], [38, 44.5], [33.5, 45], [31, 47], [28.6, 44.3]]
];
export const ISLANDS = [[[12.5, 38], [15.6, 38.2], [15.1, 36.7], [12.6, 37.6]], [[23.6, 35.6], [26.2, 35.3], [25, 34.9], [23.6, 35.2]], [[32.4, 35], [34.5, 35.6], [33.6, 34.7]], [[8.2, 40.9], [9.7, 40.9], [9.6, 39.2], [8.5, 39]], [[79.8, 9.7], [81.2, 8.6], [81.8, 7], [80.6, 5.9], [79.9, 7]]];
export const ROUTE = { muziris: [[76, 10.2]], sea: [[76, 10.2], [66, 12], [55, 13.6], [46, 12.2], [43.4, 12.3]], red: [[43.4, 12.3], [41.8, 15], [39, 19], [36.6, 22.7], [35.6, 23.9]], desert: [[35.6, 23.9], [32.8, 26]], nile: [[32.8, 26], [31, 27.8], [31.2, 30], [30, 31.2]], alexandria: [[30, 31.2]], med: [[30, 31.2], [27, 33.6], [21.5, 34.8], [17, 36.4], [15.75, 38.3], [13.6, 40.4], [12.3, 41.8]] };
export const project = ([lon, lat]) => [(lon - 8) * 12, (46 - lat) * 12.4];
export function along(place, t) {
  const line = ROUTE[place].map(project); if (line.length === 1) return line[0]; const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const at = Math.min(1, Math.max(0, t)) * far.at(-1); let k = 1; while (k < far.length - 1 && far[k] < at) k++; const part = (at - far[k - 1]) / (far[k] - far[k - 1]); return [0, 1].map((n) => line[k - 1][n] + (line[k][n] - line[k - 1][n]) * part);
}
