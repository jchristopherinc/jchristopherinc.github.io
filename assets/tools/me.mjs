// What Christopher says about himself on this site. Used by the "What we have in common" tool and by WebMCP.
// Every book named here must be in assets/data/books.json with five stars; the tests check that.
export const ROLE = 'Founding Principal Software Engineer at ZEPIC';
export const INTRO = 'I’m a Founding Principal Software Engineer at ZEPIC, based in Chennai. Before that, I was a Staff Engineer at Freshworks, where I worked on Freshchat.';
export const LINKEDIN = 'https://in.linkedin.com/in/jchristopherinc';
export const topics = [
  { id: 'java', name: 'Java', say: 'It’s one of the two languages I mostly work in.', path: 'about/', link: 'More about my work' },
  { id: 'javascript', name: 'JavaScript', say: 'It’s the other language I mostly work in.', path: 'about/', link: 'More about my work' },
  { id: 'elixir', name: 'Elixir', say: 'I explore it for fun. The pipe in my tagline comes from it.', path: '', link: 'See the tagline' },
  { id: 'startups', name: 'Startups', say: 'I’m a founding engineer at ZEPIC, and I gave Zero to One and Rework five stars.', books: ['Zero to One', 'Rework'], path: 'about/', link: 'More about my work' },
  { id: 'teams', name: 'Building teams', say: 'In college I put together a team of 25, then wrote down what it taught me.', path: 'how-to-assemble-a-rockstar-team/', link: 'Read the post' },
  { id: 'people-and-technology', name: 'People and technology', say: 'How people interact with technology fascinates me. At Freshworks, I worked on Freshchat.', path: 'about/', link: 'More about me' },
  { id: 'history', name: 'History', say: 'The Dig and Coromandel both got five stars from me. I also squeezed human history into one day.', books: ['The Dig', 'Coromandel'], path: 'tools/history/', link: 'Turn the clock' },
  { id: 'human-evolution', name: 'Human evolution', say: 'Sapiens and Early Indians are two of my five-star books.', books: ['Sapiens', 'Early Indians'], path: 'books/', link: 'See my books' },
  { id: 'psychology', name: 'Psychology', say: 'I like asking why people do what they do. The Psychology of Money got five stars.', books: ['The Psychology of Money'], path: 'books/', link: 'See my books' },
  { id: 'personal-finance', name: 'Personal finance', say: 'I gave The Richest Man in Babylon five stars, and I built the money tools on this site.', books: ['The Richest Man in Babylon'], path: 'finance/', link: 'Plan an emergency fund' },
  { id: 'fiction', name: 'Fiction', say: 'Life of Pi and The Hitchhiker’s Guide to the Galaxy both got five stars.', books: ['Life of Pi', 'The Hitchhiker\'s Guide to the Galaxy'], path: 'books/', link: 'See my books' },
  { id: 'writing', name: 'Writing stories', say: 'I write them too. One follows a late-night cab ride through Chennai.', path: 'a-ride-to-nowhere/', link: 'Read that story' }
];

export function joinWords(words) { return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`; }

export function commonGround(ids) {
  for (const id of ids) if (!topics.some((topic) => topic.id === id)) throw new RangeError(`Unknown interest: ${id}. Choose from ${topics.map((topic) => topic.id).join(', ')}.`);
  return topics.filter((topic) => ids.includes(topic.id));
}

const PROPER = ['java', 'javascript', 'elixir'];
export function hello(shared) {
  if (!shared.length) return 'Hi Christopher, I found your site and wanted to say hello.';
  const names = shared.slice(0, 3).map(({ id, name }) => PROPER.includes(id) ? name : name.toLowerCase());
  return `Hi Christopher, I found your site. Looks like we’re both into ${joinWords(names)}. I’d love to swap notes.`;
}
