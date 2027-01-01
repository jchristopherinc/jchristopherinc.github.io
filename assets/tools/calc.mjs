// Pure calculations behind the tools. Money is in rupees, rates are yearly percentages.
const check = (value, low, high, name) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < low || value > high) throw new RangeError(`${name} must be between ${low} and ${high}.`);
};

// A month is a twelfth of a 52-week year.
export function workHours({ price, pay, weekly, daily = 8 }) {
  check(price, 0, 1e9, 'Price'); check(pay, 1, 1e9, 'Pay'); check(weekly, 1, 100, 'Weekly hours');
  const hourly = pay / (weekly * 52 / 12);
  const hours = price / hourly;
  return { hourly, hours, days: hours / daily, shareOfPay: price / pay };
}

// Deposits at the end of each month, compounded monthly.
export function futureValue(monthly, rate, months) {
  check(monthly, 0, 1e8, 'Monthly amount'); check(rate, 0, 30, 'Growth'); check(months, 0, 720, 'Months');
  const r = rate / 1200;
  return r === 0 ? monthly * months : monthly * (((1 + r) ** months - 1) / r);
}

export function costOfWaiting({ monthly, rate, years, delay }) {
  check(years, 1, 60, 'Years'); check(delay, 0, years, 'Delay');
  const now = futureValue(monthly, rate, years * 12);
  const later = futureValue(monthly, rate, (years - delay) * 12);
  return { now, later, gap: now - later, unpaid: monthly * delay * 12 };
}

export function loanPlan({ principal, rate, years, extra = 0 }) {
  check(principal, 1, 1e10, 'Loan'); check(rate, 0, 40, 'Interest rate'); check(years, 1, 40, 'Years'); check(extra, 0, 1e9, 'Extra');
  const r = rate / 1200; const term = Math.round(years * 12);
  const emi = r === 0 ? principal / term : principal * r / (1 - (1 + r) ** -term);
  const run = (payment) => {
    let left = principal; let interest = 0; let months = 0;
    while (left > 0.005 && months < term) {
      const due = left * r; interest += due; left = Math.max(0, left + due - payment); months += 1;
    }
    return { months, interest };
  };
  const base = run(emi); const faster = extra > 0 ? run(emi + extra) : base;
  return { emi, term, base, faster, monthsSaved: base.months - faster.months, interestSaved: Math.max(0, base.interest - faster.interest) };
}

// Extra a month needed to finish within `months`, rounded up to the next ₹10.
export function extraToFinish({ principal, rate, years, months }) {
  const { emi, term } = loanPlan({ principal, rate, years });
  check(months, 1, term, 'Months');
  if (months === term) return 0;
  const r = rate / 1200;
  const payment = r === 0 ? principal / months : principal * r / (1 - (1 + r) ** -months);
  return Math.ceil((payment - emi) / 10) * 10;
}

export function booksLeft({ age, until, perYear, more = 0 }) {
  check(age, 1, 120, 'Age'); check(until, 1, 120, 'Read until'); check(perYear, 0, 365, 'Books a year'); check(more, 0, 365, 'Extra books');
  const years = Math.max(0, until - age);
  return { years, books: Math.floor(years * perYear), withMore: Math.floor(years * (perYear + more)) };
}

// Squeeze `span` years into one day that ends now.
export const SPAN = 300000;
export const DAY = 86400;
export const yearsAgoToSecond = (yearsAgo, span = SPAN) => DAY * (1 - Math.min(span, Math.max(0, yearsAgo)) / span);
export const secondToYearsAgo = (second, span = SPAN) => span * (1 - Math.min(DAY, Math.max(0, second)) / DAY);
export function clockText(second) {
  const s = Math.floor(Math.min(DAY - 1, Math.max(0, second)));
  return [s / 3600, s / 60 % 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
}

// 52 weeks of 40 hours.
export function meetingRate({ people, salary, yearHours = 2080 }) {
  check(people, 1, 500, 'People'); check(salary, 0, 1e10, 'Salary'); check(yearHours, 1, 8760, 'Hours');
  return people * salary / yearHours / 3600;
}

// Plugged items are the ones you would cancel. Ten years assumes prices never change.
export function subscriptionCost(items) {
  let yearly = 0; let savedYearly = 0;
  for (const { price, per, plugged } of items) {
    check(price, 0, 1e7, 'Price'); if (per !== 'month' && per !== 'year') throw new RangeError('per must be month or year.');
    const cost = per === 'month' ? price * 12 : price; if (plugged) savedYearly += cost; else yearly += cost;
  }
  return { monthly: yearly / 12, yearly, tenYears: yearly * 10, savedYearly };
}

// A queue where each person is the mother of the one before. Person 0 is you.
export function familyLine({ birth, gap, year, span = SPAN }) {
  check(year, 1900, 3000, 'Year'); check(birth, 1900, year, 'Birth year'); check(gap, 12, 60, 'Years between generations');
  const age = year - birth; return { age, gap, last: Math.ceil((span - age) / gap) };
}
// The first person in the queue who had been born when something happened.
export const ancestorAt = ({ age, gap }, yearsAgo) => Math.max(0, Math.ceil((yearsAgo - age) / gap));
export function relation(n) {
  return ['You', 'Your mother', 'Your grandmother', 'Your great-grandmother'][n] || `Your great ×${new Intl.NumberFormat('en-IN').format(n - 2)} grandmother`;
}
