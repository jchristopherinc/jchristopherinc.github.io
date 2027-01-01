// The lessons, and the starting positions each one plays. A body is [x, y, vx, vy, mass], with G = 1.
export const SCENES = {
  pair: [[-.8, 0, 0, -.45, 1], [.8, 0, 0, .45, 1]],
  // Chosen because no two stars come closer than 0.025 and the ending is the same at every step size tried.
  tangle: [[.16, -.69, -.13, .3, 1], [-1.24, .52, .1, -.55, 1], [1.08, .17, .03, .25, 1]],
  eight: [[.97000436, -.24308753, .466203685, .43236573, 1], [-.97000436, .24308753, .466203685, .43236573, 1], [0, 0, -.93240737, -.86473146, 1]]
};
export const NUDGES = [[.01, 'a hundredth'], [.001, 'a thousandth'], [.0001, 'a ten-thousandth'], [.00001, 'a hundred-thousandth']];
export const lessons = [
  { id: 'pair', name: 'Two stars', scene: 'pair', ask: 'Two stars pull on each other. What happens?', options: ['They crash', 'They repeat the same loop forever', 'They drift apart'], right: 1,
    title: 'Two is easy', say: 'Each star follows a neat oval, again and again. One formula tells you where both will be next week, or in a million years. Newton worked this out in the 1600s.' },
  { id: 'third', name: 'One more', scene: 'tangle', ask: 'Same rules, one more star. What now?', options: ['A bigger neat loop', 'A tangle that doesn’t repeat', 'They take turns'], right: 1,
    title: 'Three is trouble', say: 'Every star’s pull changes the path of the other two, which changes their pull in return. Around 1890, Henri Poincaré showed there’s no simple general formula like the one for two, and caught a first glimpse of what we now call chaos.', source: 'An introduction to the three-body problem', url: 'https://arxiv.org/abs/1901.07289' },
  { id: 'nudge', name: 'A tiny nudge', scene: 'tangle', nudge: true, ask: 'Here’s a copy of all three stars, with one moved by a tiny amount. If I make that nudge ten times smaller, how much longer do the copies agree?', options: ['About ten times longer', 'Only a little longer', 'Forever'], right: 1,
    title: 'Tiny errors grow fast', say: 'The hollow stars are the copy. They match at first, then go their own way. Measure ten times better and you only buy a few more seconds. That’s the real problem: you can never measure perfectly.' },
  { id: 'ending', name: 'The ending', scene: 'tangle', speed: 3, ask: 'Leave three evenly matched stars alone for long enough. How does it usually end?', options: ['They settle into a pattern', 'One gets thrown out', 'They dance forever'], right: 1,
    title: 'Someone has to leave', say: 'Sooner or later, one star usually steals enough speed from the others to escape, and the last two are left circling each other. Nobody can say far ahead which one goes, but the odds can be worked out.', source: 'Nature, 2019', url: 'https://www.nature.com/articles/s41586-019-1833-8' },
  { id: 'eight', name: 'The exception', scene: 'eight', ask: 'Could three equal stars ever share one neat path?', options: ['Yes', 'No'], right: 0,
    title: 'A perfect figure eight', say: 'Three equal stars can chase each other around a figure eight. Cris Moore found it with a computer in 1993, and Alain Chenciner and Richard Montgomery proved it in 2000. It needs an almost perfect start.', source: 'Annals of Mathematics', url: 'https://annals.math.princeton.edu/articles/12364' },
  { id: 'play', name: 'Your turn', scene: 'tangle', own: true, title: 'Make your own', say: 'Drag the stars anywhere, then press play. So how do we send spacecraft anywhere? Computers work it out one small step at a time, which is what this page does. And our own orbit is calm because the Sun is so heavy that everything else barely matters.' }
];
