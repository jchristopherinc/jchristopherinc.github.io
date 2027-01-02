// WebMCP: lets an AI agent in the browser use this site directly.
// Everything here only reads public pages or calculates locally. Nothing is stored or sent elsewhere.
const site = new URL('../../', import.meta.url);
const calc = () => import('../tools/calc.mjs');
const me = () => import('../tools/me.mjs');
const decisions = () => import('../tools/decide.mjs');
const planner = () => import('../finance/planner.mjs');
const get = async (path, type) => {
  const response = await fetch(new URL(path, site));
  if (!response.ok) throw new Error(`Could not load ${path}.`);
  return response[type]();
};
const posts = async () => (await get('assets/data/site.json', 'json')).posts;
const prose = async (path) => {
  const page = new DOMParser().parseFromString(await get(path, 'text'), 'text/html');
  const body = page.querySelector('.prose');
  if (!body) throw new Error('That page has no readable text.');
  return body.textContent.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();
};
const round = (n, places = 2) => Number(n.toFixed(places));
const num = (description, minimum, maximum) => ({ type: 'number', description, minimum, maximum });
const int = (description, minimum, maximum) => ({ type: 'integer', description, minimum, maximum });
const object = (properties = {}, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const rupees = 'in Indian rupees';
const ILLUSTRATION = 'An illustration, not financial advice.';

export const tools = [
  {
    name: 'get_site_overview', title: 'What this site offers',
    description: 'Get an overview of christopher.in: whose site it is, its main sections, and every interactive tool and lesson with its category, a one-line summary and a link.',
    inputSchema: object(),
    execute: async () => {
      const page = new DOMParser().parseFromString(await get('tools/', 'text'), 'text/html'); const { INTRO, LINKEDIN } = await me(); const words = (node) => node?.textContent.replace(/\s+/g, ' ').trim() || '';
      const interactive = [...page.querySelectorAll('.tools-group')].flatMap((group) => [...group.querySelectorAll('.tools-item')].map((item) => ({ category: words(group.querySelector('.tools-group__name')), name: words(item.querySelector('h2')), summary: words(item.querySelector('small')), url: new URL(item.getAttribute('href'), site).href })));
      if (!interactive.length) throw new Error('The list of tools could not be read.');
      const sections = [['about/', 'Whoami', 'Who Christopher is, his work and his interests'], ['tools/', 'Tools', 'Free interactive tools and lessons'], ['blog/', 'Blog', 'Posts he has written'], ['books/', 'Books', 'Books he has finished, with his ratings']].map(([path, name, summary]) => ({ name, summary, url: new URL(path, site).href }));
      return { about: INTRO, sections, interactive, contact: LINKEDIN };
    }
  },
  {
    name: 'get_about_christopher', title: 'About Christopher',
    description: 'Get Christopher’s own introduction: his work, background and interests.',
    inputSchema: object(),
    execute: async () => ({ url: new URL('about/', site).href, text: await prose('about/') })
  },
  {
    name: 'find_common_ground', title: 'What you have in common with Christopher',
    description: 'Introduce Christopher to the user through interests they share. Covers every interest when none are given. Returns who he is, a fact and a link for each shared interest, and a short greeting draft.',
    inputSchema: object({ interests: { type: 'array', description: 'Interests the user has.', uniqueItems: true, items: { type: 'string', enum: ['java', 'javascript', 'elixir', 'startups', 'teams', 'people-and-technology', 'history', 'human-evolution', 'psychology', 'personal-finance', 'fiction', 'writing'] } } }),
    execute: async ({ interests } = {}) => {
      const { topics, commonGround, hello, INTRO, LINKEDIN } = await me();
      if (interests !== undefined && !Array.isArray(interests)) throw new TypeError('interests must be a list.');
      const shared = interests?.length ? commonGround(interests) : topics;
      return { intro: INTRO, shared: shared.map(({ name, say, path }) => ({ interest: name, christopherSays: say, url: new URL(path, site).href })), suggestedGreeting: hello(interests?.length ? shared : []), linkedin: LINKEDIN };
    }
  },
  {
    name: 'list_posts', title: 'List blog posts',
    description: 'List every post on Christopher’s blog with its title, slug, date, link and a short summary.',
    inputSchema: object(),
    execute: async () => ({ posts: (await posts()).map(({ path, ...post }) => post) })
  },
  {
    name: 'read_post', title: 'Read a blog post',
    description: 'Get the title, date, link and full text of one blog post.',
    inputSchema: object({ slug: { type: 'string', description: 'The post’s slug, as returned by list_posts.' } }, ['slug']),
    execute: async ({ slug }) => {
      const post = (await posts()).find((item) => item.slug === slug);
      if (!post) throw new RangeError('No post has that slug. list_posts returns the valid ones.');
      return { title: post.title, date: post.date, url: post.url, text: await prose(post.path) };
    }
  },
  {
    name: 'search_books', title: 'Search Christopher’s books',
    description: 'Search the books Christopher has finished, with the rating he gave each one. Returns all of them when no filter is given. A null rating means he did not rate it.',
    inputSchema: object({ query: { type: 'string', description: 'Words from a title or author.' }, minRating: int('Only books he rated this or higher.', 1, 5) }),
    execute: async ({ query = '', minRating = 0 } = {}) => {
      const { books } = await get('assets/data/books.json', 'json'); const words = String(query).toLocaleLowerCase().split(/\s+/).filter(Boolean);
      const found = books.filter((book) => (book.rating || 0) >= minRating && words.every((word) => `${book.title} ${book.author}`.toLocaleLowerCase().includes(word)));
      return { count: found.length, books: found.map((book) => ({ title: book.title, author: book.author, rating: book.rating || null, pages: book.pages, dateRead: book.dateRead, url: `https://www.goodreads.com/book/show/${book.id}` })) };
    }
  },
  {
    name: 'plan_emergency_fund', title: 'Plan an emergency fund',
    description: `Work out an emergency fund target, what is still to save and how long it takes. Assumes no interest or inflation. ${ILLUSTRATION}`,
    inputSchema: object({ monthlyExpenses: num(`Essential monthly expenses, ${rupees}.`, 0.01, 1e8), savings: num(`Emergency savings so far, ${rupees}.`, 0, 1e8), months: int('Months to cover. Usually 6.', 1, 24), monthlyContribution: num(`Amount added each month, ${rupees}.`, 0, 1e8) }, ['monthlyExpenses', 'savings']),
    execute: async ({ monthlyExpenses, savings, months = 6, monthlyContribution = 0 }) => {
      const r = (await planner()).calculateFund({ expensesPaise: Math.round(monthlyExpenses * 100), savingsPaise: Math.round(savings * 100), months, contributionPaise: Math.round(monthlyContribution * 100) });
      return { target: r.targetPaise / 100, stillToSave: r.gapPaise / 100, fullMonthsCovered: r.coveredMonths, monthsToTarget: r.monthsToGoal };
    }
  },
  {
    name: 'convert_price_to_work_hours', title: 'Price in work hours',
    description: 'Convert a price into the hours someone must work to pay for it.',
    inputSchema: object({ price: num(`Price, ${rupees}.`, 0, 1e9), monthlyPay: num(`Monthly take-home pay, ${rupees}.`, 1, 1e9), weeklyHours: num('Hours worked a week. Usually 40 to 45.', 1, 100) }, ['price', 'monthlyPay', 'weeklyHours']),
    execute: async ({ price, monthlyPay, weeklyHours }) => {
      const r = (await calc()).workHours({ price, pay: monthlyPay, weekly: weeklyHours });
      return { hours: round(r.hours), eightHourDays: round(r.days), hourlyPay: round(r.hourly), percentOfMonthlyPay: round(r.shareOfPay * 100) };
    }
  },
  {
    name: 'compare_saving_now_or_later', title: 'Cost of waiting to save',
    description: `Compare saving a monthly amount from today with starting some years later. Returns both final amounts and the difference. The growth rate is an assumption, not a forecast. ${ILLUSTRATION}`,
    inputSchema: object({ monthly: num(`Saved every month, ${rupees}.`, 0, 1e8), years: num('Years until the money is needed.', 1, 60), growthRate: num('Assumed yearly growth, in percent. A personal assumption with no default.', 0, 30), delayYears: num('Years waited before starting. Not more than years.', 0, 60) }, ['monthly', 'years', 'growthRate', 'delayYears']),
    execute: async ({ monthly, years, growthRate, delayYears }) => {
      const r = (await calc()).costOfWaiting({ monthly, rate: growthRate, years, delay: delayYears });
      return { startToday: round(r.now), startLater: round(r.later), costOfWaiting: round(r.gap), depositsSkipped: round(r.unpaid), growthMissed: round(r.gap - r.unpaid) };
    }
  },
  {
    name: 'calculate_loan_prepayment', title: 'Loan prepayment',
    description: `Work out how many months and how much interest an extra monthly payment saves on a fixed-rate loan. Ignores prepayment charges. ${ILLUSTRATION}`,
    inputSchema: object({ principal: num(`Loan left to pay, ${rupees}.`, 1, 1e10), interestRate: num('Yearly interest, in percent.', 0, 40), years: num('Years left.', 1, 40), extraMonthly: num(`Extra paid each month, ${rupees}.`, 0, 1e9) }, ['principal', 'interestRate', 'years', 'extraMonthly']),
    execute: async ({ principal, interestRate, years, extraMonthly }) => {
      const r = (await calc()).loanPlan({ principal, rate: interestRate, years, extra: extraMonthly });
      return { monthlyInstalment: round(r.emi), monthsWithoutExtra: r.base.months, monthsWithExtra: r.faster.months, monthsSaved: r.monthsSaved, interestSaved: round(r.interestSaved) };
    }
  },
  {
    name: 'estimate_books_left_to_read', title: 'Books left to read',
    description: 'Estimate how many more books someone will read by an age they choose.',
    inputSchema: object({ age: num('Current age.', 1, 120), booksPerYear: num('Books read a year.', 0, 365), untilAge: num('Last age to count. A chosen number, not a life expectancy.', 1, 120) }, ['age', 'booksPerYear', 'untilAge']),
    execute: async ({ age, booksPerYear, untilAge }) => {
      const r = (await calc()).booksLeft({ age, until: untilAge, perYear: booksPerYear, more: 12 });
      return { books: r.books, withOneMoreAMonth: r.withMore, years: r.years };
    }
  },
  {
    name: 'convert_years_ago_to_clock', title: 'Human history as one day',
    description: 'Convert a number of years ago into a time on a 24-hour clock where midnight is 300,000 years ago, when our species appears, and the next midnight is now.',
    inputSchema: object({ yearsAgo: num('How many years ago it happened.', 0, 300000) }, ['yearsAgo']),
    execute: async ({ yearsAgo }) => {
      const { yearsAgoToSecond, clockText, DAY, SPAN } = await calc();
      if (!Number.isFinite(yearsAgo) || yearsAgo < 0 || yearsAgo > SPAN) throw new RangeError(`yearsAgo must be between 0 and ${SPAN}.`);
      const second = yearsAgoToSecond(yearsAgo);
      return { time: clockText(second), secondsBeforeMidnight: round(DAY - second, 1) };
    }
  },
  {
    name: 'calculate_meeting_cost', title: 'Meeting cost',
    description: 'Work out what a meeting costs in salary, over 52 weeks of 40 hours.',
    inputSchema: object({ people: int('People in the meeting.', 1, 500), averageSalary: num(`Average yearly salary, ${rupees}.`, 0, 1e10), minutes: num('Length of the meeting in minutes.', 0, 1440) }, ['people', 'averageSalary', 'minutes']),
    execute: async ({ people, averageSalary, minutes }) => {
      if (!Number.isFinite(minutes) || minutes < 0 || minutes > 1440) throw new RangeError('minutes must be between 0 and 1440.');
      const perSecond = (await calc()).meetingRate({ people, salary: averageSalary });
      return { cost: round(perSecond * minutes * 60), perMinute: round(perSecond * 60) };
    }
  },
  {
    name: 'calculate_subscription_cost', title: 'Subscription cost',
    description: 'Calculate what a list of subscriptions costs per month, per year and over ten years at today’s prices, and how much less it would be without some of them.',
    inputSchema: object({ subscriptions: { type: 'array', minItems: 1, maxItems: 100, description: 'The subscriptions.', items: object({ name: { type: 'string', description: 'What it is.' }, price: num(`Price each time it is paid, ${rupees}.`, 0, 1e7), per: { type: 'string', enum: ['month', 'year'], description: 'How often it is paid.' }, cancel: { type: 'boolean', description: 'True if the user would cancel it.' } }, ['price', 'per']) } }, ['subscriptions']),
    execute: async ({ subscriptions }) => {
      if (!Array.isArray(subscriptions) || !subscriptions.length || subscriptions.length > 100) throw new RangeError('Give between 1 and 100 subscriptions.');
      const r = (await calc()).subscriptionCost(subscriptions.map(({ price, per, cancel }) => ({ price, per, plugged: cancel === true })));
      return { monthly: round(r.monthly), yearly: round(r.yearly), tenYears: round(r.tenYears), savedYearlyByCancelling: round(r.savedYearly) };
    }
  },
  {
    name: 'find_ancestor_alive_then', title: 'Your family line',
    description: 'Estimate which of the user’s ancestors, going from mother to mother, was alive at a moment in the past. A rough average, not genealogy.',
    inputSchema: object({ birthYear: int('Year the user was born.', 1900, 3000), yearsAgo: num('How many years ago the moment was.', 0, 300000), generationYears: num('Years between generations. Defaults to 23, near the long-run average for mothers in a 2023 study.', 12, 60) }, ['birthYear', 'yearsAgo']),
    execute: async ({ birthYear, yearsAgo, generationYears = 23 }) => {
      const { familyLine, ancestorAt, relation, SPAN } = await calc();
      if (!Number.isFinite(yearsAgo) || yearsAgo < 0 || yearsAgo > SPAN) throw new RangeError(`yearsAgo must be between 0 and ${SPAN}.`);
      const back = ancestorAt(familyLine({ birth: birthYear, gap: generationYears, year: new Date().getFullYear() }), yearsAgo);
      return { generationsBack: back, ancestor: relation(back) };
    }
  },
  {
    name: 'check_if_meeting_needed', title: 'Does this need a meeting?',
    description: 'Check whether something needs a meeting, from up to six yes-or-no answers. Returns a verdict with a draft message, or the next unanswered question when the answers so far are not enough.',
    inputSchema: object(Object.fromEntries(Object.entries({ personal: 'Is it personal?', together: 'Do people need to work something out together?', know: 'Does anyone need to know about it?', writing: 'Could comments on a document settle it?', deciders: 'Can the people who decide be there?', outcome: 'Can the user say in one sentence what will have been decided by the end?' }).map(([id, description]) => [id, { type: 'boolean', description }]))),
    execute: async (answers = {}) => {
      const { decide, questions } = await decisions(); const { question, verdict } = decide(answers);
      return question ? { note: 'Each call uses only the answers included in it.', nextQuestion: question, ask: questions[question].ask, hint: questions[question].hint } : { verdict: verdict.title, why: verdict.why, draft: verdict.draft || null };
    }
  },
  {
    name: 'explain_three_body_problem', title: 'Explain the three-body problem',
    description: 'Get a short, sourced explanation of the three-body problem, with simulated times showing how little a more precise start helps, and a link to the interactive lesson.',
    inputSchema: object(),
    execute: async () => {
      const [{ lessons, NUDGES, SCENES }, { partingTime }] = await Promise.all([import('../tools/three-body-lessons.mjs'), import('../tools/gravity.mjs')]);
      return { lesson: new URL('tools/three-body/', site).href, points: lessons.filter((item) => item.ask).map(({ title, say, url }) => ({ title, text: say, source: url || null })), timeUntilCopiesPart: NUDGES.map(([by]) => ({ nudge: by, simulatedSeconds: round(partingTime(SCENES.tangle, by), 1) })) };
    }
  },
  {
    name: 'simulate_natural_selection', title: 'Simulate natural selection',
    description: 'Run a small random simulation: a bird eats the beetles that stand out, and survivors have similar young. Returns how well the population matches the ground before and after. A teaching model.',
    inputSchema: object({ ground: { type: 'string', enum: ['sand', 'moss', 'bark'], description: 'Ground the beetles live on.' }, rounds: int('Rounds of eating and breeding.', 1, 50), youngDiffer: { type: 'boolean', description: 'False makes every young beetle an exact copy.' } }, ['ground']),
    execute: async ({ ground, rounds = 6, youngDiffer = true }) => {
      const { PLACES, evolve } = await import('../tools/evolve.mjs');
      if (!Object.hasOwn(PLACES, ground)) throw new RangeError('ground must be sand, moss or bark.'); if (!Number.isInteger(rounds) || rounds < 1 || rounds > 50) throw new RangeError('rounds must be a whole number from 1 to 50.');
      return { percentMatchedEachRound: evolve({ place: PLACES[ground].shade, rounds, vary: youngDiffer !== false }).matches, lesson: new URL('tools/natural-selection/', site).href };
    }
  },
  {
    name: 'simulate_fair_bets', title: 'Simulate fair bets',
    description: 'Run the yard-sale model: 100 people start with ₹100 and bet on fair coin flips. Returns how the money ends up. Random, so results differ each time. A toy model, not a full account of real inequality.',
    inputSchema: object({ rounds: int('Rounds of betting. Everyone plays about once a round.', 1, 2000), betPercent: num('Size of each bet, as a percentage of the poorer person’s money.', 1, 100), taxPercent: num('Percentage taken from everyone after each round and shared out equally.', 0, 100) }),
    execute: async ({ rounds = 300, betPercent = 20, taxPercent = 0 } = {}) => {
      const { town, round: bet, summary } = await import('../tools/fortunes.mjs');
      if (!Number.isInteger(rounds) || rounds < 1 || rounds > 2000) throw new RangeError('rounds must be a whole number from 1 to 2000.');
      let money = town(); for (let i = 0; i < rounds; i++) money = bet(money, { share: betPercent / 100, tax: taxPercent / 100 });
      const r = summary(money); return { topTenHoldPercent: round(r.topTen * 100, 1), bottomHalfHoldPercent: round(r.bottomHalf * 100, 1), richest: round(r.richest), peopleUnder10Rupees: r.nearlyBroke, lesson: new URL('tools/coin-flips/', site).href };
    }
  },
  {
    name: 'simulate_small_world', title: 'Simulate six degrees of separation',
    description: 'Calculate how random friendships shrink a simulated world of 1,000 people who otherwise know only their ten nearest neighbours. Returns the average steps between people with and without those friendships. A random teaching model.',
    inputSchema: object({ friendships: int('Number of random friendships in the simulation.', 0, 1000) }, ['friendships']),
    execute: async ({ friendships }) => {
      if (!Number.isInteger(friendships) || friendships < 0 || friendships > 1000) throw new RangeError('friendships must be a whole number from 0 to 1000.');
      const { ring, befriend, apart } = await import('../tools/small-world.mjs'); const friends = ring(); const before = apart(friends); for (let i = 0; i < friendships; i++) befriend(friends);
      return { averageStepsBefore: round(before, 1), averageStepsAfter: round(apart(friends), 1), lesson: new URL('tools/six-degrees/', site).href };
    }
  },
  {
    name: 'simulate_neighbourhoods', title: 'Simulate how neighbourhoods divide',
    description: 'Run Schelling’s model: two groups share a town and move if too few neighbours are like them. Returns how alike neighbours are before and after. A random toy model that leaves out laws, prices and discrimination.',
    inputSchema: object({ wantAlikePercent: num('Smallest share of similar neighbours each person is happy with.', 0, 70), likeVariety: { type: 'boolean', description: 'True makes people also unhappy if more than 90% of neighbours are like them.' } }),
    execute: async ({ wantAlikePercent = 30, likeVariety = false } = {}) => {
      if (!(wantAlikePercent >= 0 && wantAlikePercent <= 70)) throw new RangeError('wantAlikePercent must be from 0 to 70.');
      const { settle, run, summary } = await import('../tools/neighbours.mjs'); const rule = { want: wantAlikePercent / 100, limit: likeVariety === true ? .9 : 1 }; const start = settle(); const end = run(start, rule); const s = summary(end.town, rule);
      return { alikePercentBefore: round(summary(start, rule).alike * 100), alikePercentAfter: round(s.alike * 100), stillWantToMove: s.unhappy, moves: end.moves, lesson: new URL('tools/neighbourhoods/', site).href };
    }
  },
  {
    name: 'simulate_prisoners_dilemma', title: 'Simulate the prisoner’s dilemma',
    description: 'Let five strategies (always kind, taker, copycat, grudger, forgiver) play the repeated prisoner’s dilemma for 40 generations, where higher earners grow. Returns each one’s final share.',
    inputSchema: object({ meetings: int('Times each pair meets.', 1, 50), mistakePercent: num('Chance that a move comes out wrong.', 0, 50) }),
    execute: async ({ meetings = 10, mistakePercent = 0 } = {}) => {
      if (!Number.isInteger(meetings) || meetings < 1 || meetings > 50) throw new RangeError('meetings must be a whole number from 1 to 50.'); if (!(mistakePercent >= 0 && mistakePercent <= 50)) throw new RangeError('mistakePercent must be from 0 to 50.');
      const { NAMES, STRATEGIES, compete } = await import('../tools/trust.mjs'); const end = compete({ rounds: meetings, mistakes: mistakePercent / 100, generations: 40 }).at(-1);
      return { note: 'A teaching model. A different mix of strategies can have a different winner.', finalSharePercent: Object.fromEntries(NAMES.map((name, i) => [STRATEGIES[name].name, round(end[i] * 100, 1)])), lesson: new URL('tools/prisoners-dilemma/', site).href };
    }
  },
  {
    name: 'get_keeladi_finds_by_depth', title: 'What was found at Keeladi, by depth',
    description: 'Get what archaeologists recorded at a depth at Keeladi, an early historic site in Tamil Nadu: the soil layer, each find with its exact depth and trench, any carbon date, and sources. Covers every foot when none is given.',
    inputSchema: object({ foot: int('Feet below the surface. 1 is the first foot.', 1, 14) }),
    execute: async ({ foot: n } = {}) => {
      const { foot, FEET, SOURCES } = await import('../tools/keeladi-finds.mjs'); const list = n === undefined ? Array.from({ length: FEET }, (_, i) => i + 1) : [n];
      return { note: 'Finds come from different trenches, so equal depth is not equal age. The dating of the site is disputed. Soil layers are from trench YC1, and their edges are approximate.', feet: list.map(foot).map((f) => ({ foot: f.n, centimetres: [round(f.from * 100, 0), round(f.to * 100, 0)], layers: f.layers.map(({ name, soil, finds }) => ({ name, soil, finds })), finds: f.finds.map((find) => ({ name: find.name, metres: find.depth, trench: find.trench, about: find.say, ...(find.date ? { carbonDate: find.date } : {}), source: SOURCES[find.source].url })) })), lesson: new URL('tools/keeladi/', site).href };
    }
  },
  {
    name: 'get_tamil_letter_history', title: 'How a Tamil letter changed',
    description: 'Get the dates covered by the lesson on how 18 Tamil consonants changed from Tamil-Brahmi into modern Tamil and Vatteluttu. Optionally converts a name or word, typed in Tamil or English letters, into Tamil-Brahmi.',
    inputSchema: object({ word: { type: 'string', description: 'A name or word in Tamil or English letters.', maxLength: 40 } }),
    execute: async ({ word = '' } = {}) => {
      if (typeof word !== 'string' || word.length > 40) throw new RangeError('word must be text of up to 40 characters.');
      const { LETTERS, TAMIL_YEARS, ROUND_YEARS, toTamil, toBrahmi } = await import('../tools/tamil-letters-data.mjs'); const tamil = /[a-z]/i.test(word) ? toTamil(word) : word.trim();
      return { note: 'Shapes are redrawn by hand from the chart in Unicode document L2/16-068. Years are the middle of the centuries shown. Spelling from English letters is a rough guess.', letters: LETTERS.map((l) => ({ letter: l.now, sound: l.say })), tamilStops: TAMIL_YEARS, vatteluttuStops: ROUND_YEARS, ...(tamil ? { tamil, tamilBrahmi: toBrahmi(tamil) } : {}), source: 'https://unicode.org/L2/L2016/16068-vatteluttu.pdf', lesson: new URL('tools/tamil-letters/', site).href };
    }
  },
  {
    name: 'simulate_pepper_voyage', title: 'A pepper ship from Muziris to Rome',
    description: 'Simulate a Roman-era voyage carrying pepper from Muziris in Kerala to Rome. Returns each leg, the days spent waiting for the monsoon or for spring, and the arrival date.',
    inputSchema: object({ month: int('Month the ship is ready to leave. 1 is January.', 1, 12) }, ['month']),
    execute: async ({ month } = {}) => {
      const { voyage, date } = await import('../tools/voyage.mjs'); const trip = voyage(month - 1);
      return { note: 'A model. Times follow Pliny for the outward trip and assume the return took as long. The sail to Rome is a modern estimate. Pliny has ships leaving India in December or early January; the model allows November to mid February.', readyOn: date(trip.start), arrives: date(trip.end), totalDays: trip.days, daysWaiting: trip.waiting, legs: trip.legs.map(({ kind, days, say }) => ({ kind, days, about: say })), lesson: new URL('tools/pepper-route/', site).href };
    }
  },
  {
    name: 'simulate_outbreak', title: 'Spread a disease through a town',
    description: 'Simulate outbreaks of flu, polio or measles in a town of 1,000 people with a chosen share vaccinated. Returns the average number who catch it over 20 runs and the share needed to stop it spreading.',
    inputSchema: object({ disease: { type: 'string', enum: ['flu', 'polio', 'measles'], description: 'Which disease.' }, vaccinatedPercent: num('Share of people vaccinated.', 0, 100) }, ['disease', 'vaccinatedPercent']),
    execute: async ({ disease, vaccinatedPercent } = {}) => {
      const { DISEASES, PEOPLE, FIRST, needed, outbreak } = await import('../tools/epidemic.mjs'); if (!Object.hasOwn(DISEASES, disease)) throw new RangeError('disease must be flu, polio or measles.'); if (typeof vaccinatedPercent !== 'number' || !(vaccinatedPercent >= 0 && vaccinatedPercent <= 100)) throw new RangeError('vaccinatedPercent must be from 0 to 100.');
      const { r0 } = DISEASES[disease]; const runs = Array.from({ length: 20 }, () => outbreak({ r0, vaccinated: vaccinatedPercent / 100 }).caught);
      return { note: 'A teaching model with random mixing and a vaccine that always works. Real flu needs a higher share than this model gives. Not medical advice.', people: PEOPLE, illAtStart: FIRST, eachCouldInfect: r0, averageCaught: round(runs.reduce((a, b) => a + b) / runs.length, 0), fewest: Math.min(...runs), most: Math.max(...runs), vaccinatedPercentToStopIt: Math.ceil(needed(r0) * 100), lesson: new URL('tools/outbreak/', site).href };
    }
  },
  {
    name: 'simulate_traffic_jam', title: 'Cars on a ring road',
    description: 'Simulate cars on a 230 metre ring road after one driver taps the brakes, and report whether the slowdown fades or becomes a jam. Can include one calm driver who holds a steady speed.',
    inputSchema: object({ cars: int('Cars on the ring.', 8, 26), calmDriver: { type: 'boolean', description: 'Whether one driver holds a steady speed for the second half.' } }, ['cars']),
    execute: async ({ cars, calmDriver = false } = {}) => {
      if (!Number.isInteger(cars) || cars < 8 || cars > 26) throw new RangeError('cars must be a whole number from 8 to 26.'); if (typeof calmDriver !== 'boolean') throw new TypeError('calmDriver must be true or false.'); const { settle } = await import('../tools/ring-road.mjs'); const end = settle(cars, { seconds: 480, calm: calmDriver === true });
      return { note: 'A simple driver model tuned to behave like the 2008 experiment by Sugiyama and others.', jam: end.slowest < 6, averageKmh: round(end.average, 1), slowestKmh: round(end.slowest, 1), fastestKmh: round(end.fastest, 1), lesson: new URL('tools/traffic-jam/', site).href };
    }
  },
  {
    name: 'calculate_rupee_value', title: 'What old rupees are worth',
    description: 'Calculate how inflation in India changed what an amount of rupees could buy between two years from 1960 to 2025, using World Bank consumer prices.',
    inputSchema: object({ amount: num(`Amount ${rupees}.`, 1, 1e12), fromYear: int('Starting year.', 1960, 2025), toYear: int('Ending year. 2025 when left out.', 1960, 2025) }, ['amount', 'fromYear']),
    execute: async ({ amount, fromYear, toYear } = {}) => {
      const { LAST, SOURCE, buys, needs, between } = await import('../tools/rupee.mjs'); const to = toYear ?? LAST; if (typeof amount !== 'number' || !(amount >= 1 && amount <= 1e12)) throw new RangeError('amount must be from 1 to 1,000,000,000,000.'); const worth = buys(amount, fromYear, to); if (to < fromYear) throw new RangeError('toYear must not be before fromYear.'); const sum = between(fromYear, to);
      return { note: 'Based on average consumer prices. Personal costs differ.', fromYear, toYear: to, sameMoneyBuys: round(worth), neededForSameThings: round(needs(amount, fromYear, to)), averageRisePercent: round(sum.rate, 1), ...(sum.worst ? { fastestYear: { year: sum.worst.year, risePercent: round(sum.worst.rise, 1) } } : {}), source: SOURCE, lesson: new URL('tools/rupee-value/', site).href };
    }
  }
];

// Chrome's trial uses document.modelContext. The December 2026 draft renames it to
// window.toolManager and moves the descriptive fields into naturalLanguageProperties.
export async function register(view = globalThis) {
  const trial = view.document?.modelContext; const draft = view.toolManager;
  const api = typeof trial?.registerTool === 'function' ? trial : typeof draft?.registerTool === 'function' ? draft : null;
  if (!api) return 0;
  const results = await Promise.allSettled(tools.map(async ({ name, title, description, inputSchema, execute }) => {
    const run = async (input) => execute(input ?? {});
    const outputSchema = { type: 'object' };
    await api.registerTool(api === trial
      ? { name, title, description, inputSchema, outputSchema, annotations: { readOnlyHint: true }, execute: run }
      : { name, naturalLanguageProperties: { title, description, inputSchema, outputSchema, annotations: { effectHint: 'none' } }, execute: run });
  }));
  for (const result of results) if (result.status === 'rejected') console.warn('WebMCP tool not registered:', result.reason);
  return results.filter((result) => result.status === 'fulfilled').length;
}

// The token in _config.yml is a third-party one. Chrome rejects those in the page's own HTML
// and accepts them only when an external script adds them, so this file does it.
export function startTrial(doc) {
  const token = doc.querySelector('meta[name="webmcp-origin-trial"]')?.content;
  if (!token) return false;
  const meta = doc.createElement('meta'); meta.httpEquiv = 'origin-trial'; meta.content = token;
  doc.head.append(meta); return true;
}

if (typeof window !== 'undefined') { startTrial(document); register(window); }
