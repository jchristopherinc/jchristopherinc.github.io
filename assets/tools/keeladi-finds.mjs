// What was recorded at each depth at Keeladi, in metres below the surface.
// Only finds with a published depth go in FINDS. They come from different trenches, so equal depth is not equal age.
export const FOOT = .3048; export const FEET = 14;
export const SOURCES = {
  asi: { name: 'Ramakrishna and others, Heritage, 2018', url: 'https://heritageuniversityofkerala.com/JournalPDF/Volume6/2.pdf' },
  state: { name: 'Tamil Nadu Department of Archaeology, 2019', url: 'https://www.vinavu.com/wp-content/uploads/2019/09/Keeladi-Book-English-18-09-2019.pdf' },
  dtnext: { name: 'DT Next, 2021', url: 'https://www.dtnext.in/tamilnadu/2021/07/17/excavations-at-keeladi-reveals-existence-of-presangam-era' }
};
// Trench YC1. The paper gives soils, greatest thicknesses and finds for each layer. Layers slope, so `to` is an
// approximate edge, placed so that every find with a recorded depth in YC1 sits inside the layer it was found in.
export const LAYERS = [
  { name: 'Topsoil', to: .16, colour: '#8d8578', soil: 'loose and grey', finds: [] },
  { name: 'Layer 1', to: .58, colour: '#6b4a33', soil: 'dark brown and compact', finds: ['a few rough red and black-and-red pots', 'green and maroon glass beads', 'terracotta discs'] },
  { name: 'Layer 2', to: 1.2, colour: '#a97c53', soil: 'light brown', finds: ['rouletted ware', 'many glass beads', 'carnelian and agate beads', 'gamesmen', 'an ear stud', 'copper rods for eyeliner'] },
  { name: 'Layer 3', to: 1.58, colour: '#bdb5a5', soil: 'light grey and loose', finds: ['shell bangles', 'cowries', 'quartz beads', 'figurines', 'finer black-and-red pots lower down'] },
  { name: 'Layer 4', to: 2.3, colour: '#a39b8c', soil: 'light grey', finds: ['copper and iron objects', 'soapstone beads', 'shell bangles', 'cowries', 'fine black-and-red ware'] },
  { name: 'Layer 5', to: 2.92, colour: '#b98f45', soil: 'yellowish brown and loose', finds: ['more copper rods and bangles', 'bone points', 'shell bangles', 'cowries'] },
  { name: 'Layer 6', to: 3.17, colour: '#aea799', soil: 'light grey', finds: ['a few terracotta discs', 'more fine black-and-red ware than rough red'] },
  { name: 'Layer 7', to: 3.32, colour: '#7d5638', soil: 'brown and loose', finds: ['a group of fine black-and-red bowls, still in place', 'a shell bangle'] },
  { name: 'Layer 8', to: 4, colour: '#46352c', soil: 'blackish brown', finds: ['stone axes (celts)', 'iron objects', 'shell bangles', 'white-painted black-and-red ware'] }
];
export const NATURAL = { name: 'Natural soil', colour: '#c9a46a' };
export const FINDS = [
  { depth: .15, art: 'well', name: 'Top of a ring well', trench: 'Locality II', source: 'asi', say: 'Fourteen clay rings, stacked into a well. It starts here and runs about 5 metres down, past everything you’re about to dig.' },
  { depth: .4, art: 'brick', name: 'A late brick wall', trench: 'YF5/2', source: 'asi', say: 'Only a fragment. The excavators thought it was probably later than the big buildings below.' },
  { depth: .6, art: 'brick', name: 'Bricks set on end', trench: 'Locality I', source: 'asi', say: 'Three rows of bricks, standing upright and heading south. On its own, so nobody can say what it was.' },
  { depth: 1, art: 'dish', name: 'Someone’s own dish', trench: 'Locality II', source: 'asi', say: 'An unbroken black-and-red dish, found at about this depth in a brick tank. It’s marked “centan avathi”, probably its owner’s name.' },
  { depth: 1.02, art: 'jar', name: 'Five storage jars', trench: 'YC1', source: 'asi', say: 'Set into a floor of rammed clay. White crust still clung to them, inside and out.' },
  { depth: 1.26, art: 'well', name: 'A patterned well ring', trench: '2021 dig', source: 'dtnext', say: 'A terracotta ring 77 cm across, with a pattern like twisted rope. Two more turned up as they dug on.' },
  { depth: 1.47, art: 'beads', name: '120 paste beads', trench: 'A2/2', source: 'state', say: 'All from one spot. Eight centimetres further down, there were three times as many.' },
  { depth: 1.55, art: 'beads', name: '357 paste beads', trench: 'A2/2', source: 'state', say: 'The same trench again. That season gave up 2,301 beads in all.' },
  { depth: 1.55, art: 'brick', name: 'The top of a big brick tank', trench: 'YF1/1', source: 'asi', say: 'One of the biggest structures on the site. Its floor is over a metre below.' },
  { depth: 1.6, art: 'sherd', name: 'Writing on a pot', trench: 'YC1', source: 'asi', say: 'A piece of pot with Tamil-Brahmi letters, an early script used for Tamil.' },
  { depth: 1.8, art: 'pipe', name: 'A covered brick drain', trench: 'Locality II', source: 'asi', say: 'The lowest of several channels, built over each other at different times. This one splits in two.' },
  { depth: 1.95, art: 'charcoal', name: 'A dated sample', trench: 'YF4/2', source: 'asi', date: 'about 200 BCE', say: 'Carbon dating put this sample and another from 2.5 metres at about 200 to 195 BCE.' },
  { depth: 2, art: 'charcoal', name: 'Another dated sample', trench: 'not stated', source: 'state', date: 'early 3rd century BCE', say: 'From the state’s 2018 season. Nearly the same depth as the other one, but an older date. Depth alone isn’t a calendar.' },
  { depth: 2.16, art: 'sherd', name: '“Sathan”', trench: 'YC1', source: 'asi', say: 'The Tamil-Brahmi letters on this piece of pot read “sathan”.' },
  { depth: 2.25, art: 'pipe', name: 'Clay water pipes', trench: 'YF4/2', source: 'asi', say: 'Terracotta pipes, each fitted into the next for 3.5 metres, with a pot at the mouth.' },
  { depth: 2.36, art: 'sherd', name: '“Eravathan”', trench: 'YC1', source: 'asi', say: 'Scratched in Tamil-Brahmi on the lid of a red pot.' },
  { depth: 2.4, art: 'whorl', name: 'A spindle whorl', trench: 'A3/2', source: 'state', say: 'A small weight for spinning thread, probably cotton. It was cut from a broken pot.' },
  { depth: 2.5, art: 'charcoal', name: 'A dated sample', trench: 'YF1/1', source: 'asi', date: 'about 200 BCE', say: 'Half a metre deeper than the one in trench YF4/2, with nearly the same date.' },
  { depth: 2.7, art: 'brick', name: 'The floor of the big tank', trench: 'YF1/1', source: 'asi', say: 'The neat brick floor of the tank whose top you passed at 1.55 metres.' },
  { depth: 3, art: 'well', name: 'A well under the tank', trench: 'YF1/1', source: 'asi', say: 'Six rings, 2 metres tall, beneath the brick tank. Someone was drawing water here before it was built.' },
  { depth: 3.53, art: 'charcoal', name: 'The sample that made headlines', trench: 'not stated', source: 'state', date: 'end of the 6th century BCE', say: 'If it’s right, people lived here about 2,500 years ago. This is the date people still argue about.' },
  { depth: 4.08, art: 'well', name: 'Broken well rings', trench: 'A3/2', source: 'state', say: 'Large pieces of terracotta rings. Elsewhere on the site, below 4 metres, two trenches held cartloads of broken pots.' }
];
const NOTES = [
  'Loose grey topsoil, then the first packed brown earth. History starts about a hand’s width down.',
  'Dark, hard soil with not much in it. Most of the pottery is rough and plain.',
  'The soil turns lighter, and suddenly there’s more of everything: beads, game pieces and pottery with rouletted patterns.',
  'This is where the buildings begin. Across the site, brick structures start at about 1 metre.',
  'Pale, loose soil. Shell bangles and cowries appear for the first time. The sea is a long way from here.',
  'A busy foot: beads, bricks, a drain, and someone’s writing.',
  'Two samples from this foot have been dated. They don’t quite agree.',
  'The best foot of the dig for meeting people by name.',
  'You’ve reached the bottom of the brick tank.',
  'Older than the big tank. The pots are getting finer, not rougher.',
  'Finds thin out. Then, in a thin brown layer, a group of fine bowls still sitting where someone left them.',
  'The soil turns nearly black. One sample from this deep made the news.',
  'Still nearly black. Stone axes lie in the same layer as iron.',
  'Trench YC1 stops at 4 metres. Others went on a little further.'
];
export const footOf = (depth) => Math.floor(depth / FOOT + 1e-9) + 1;
export const layersIn = (from, to) => LAYERS.filter((layer, i) => layer.to > from + .01 && (i ? LAYERS[i - 1].to : 0) < to - .01);
// The layer that fills most of a foot, or nothing when most of it lies below trench YC1.
export function mainLayer(from, to) { let best = null; let most = (to - from) / 3; LAYERS.forEach((layer, i) => { const share = Math.min(to, layer.to) - Math.max(from, i ? LAYERS[i - 1].to : 0); if (share > most) { most = share; best = layer; } }); return best; }
export function foot(n) {
  if (!Number.isInteger(n) || n < 1 || n > FEET) throw new RangeError(`foot must be a whole number from 1 to ${FEET}.`);
  const from = (n - 1) * FOOT; const to = n * FOOT; return { n, from, to, note: NOTES[n - 1], layers: layersIn(from, to), finds: FINDS.filter((find) => footOf(find.depth) === n) };
}
