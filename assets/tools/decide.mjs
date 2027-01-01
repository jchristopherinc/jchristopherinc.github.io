// "Does this need a meeting?" as a small decision tree. Opinions, not research.
export const questions = {
  personal: { short: 'Personal', ask: 'Is it personal?', hint: 'Bad news, a disagreement, or feedback on someone’s work.', yes: 'talk', no: 'together' },
  together: { short: 'Work it out together', ask: 'Do people need to work something out together?', hint: 'A decision, a plan, or a problem nobody can solve alone.', yes: 'writing', no: 'know' },
  know: { short: 'Someone should know', ask: 'Does anyone need to know about it?', hint: 'Would someone do something differently because of it?', yes: 'message', no: 'nothing' },
  writing: { short: 'Writing could settle it', ask: 'Could comments on a document settle it?', hint: 'Give people a day to think and reply.', yes: 'document', no: 'deciders' },
  deciders: { short: 'Deciders can come', ask: 'Can the people who decide be there?', hint: 'Otherwise you’ll meet again to repeat it.', yes: 'outcome', no: 'wait' },
  outcome: { short: 'Clear outcome', ask: 'Can you finish this sentence? “By the end, we will have decided…”', hint: 'One sentence, no “discuss” or “sync”.', yes: 'meeting', no: 'notyet' }
};
// size is how much of the calendar hour is left, in percent.
export const verdicts = {
  meeting: { title: 'Yes, have the meeting', label: '30 minutes', size: 50, why: 'It needs people, at the same time, with something to decide. Keep it to 30 minutes and invite only who’s needed.', draft: 'Hi all, can we meet for 30 minutes? By the end, we will have decided [what]. Please read [link] before we start.' },
  talk: { title: 'Talk, just the two of you', label: 'A quiet chat', size: 40, why: 'Personal things deserve a voice, not an audience or a message.', draft: 'Hi [name], do you have 20 minutes today? I’d like to talk about [topic], just the two of us.' },
  message: { title: 'Send a message', label: 'A message', size: 16, why: 'People need to know, but they don’t need to be in a room to read it.', draft: 'Hi all, a quick update: [what changed]. What it means for you: [what to do]. No reply needed unless something looks wrong.' },
  document: { title: 'Write it down', label: 'A document', size: 20, why: 'Writing gives everyone time to think, and leaves a record of why you decided.', draft: 'Hi all, I’ve written up [topic] here: [link]. Please comment by [day]. If nobody objects, we’ll go with [option].' },
  wait: { title: 'Wait for the deciders', label: 'Not yet', size: 30, why: 'Without them, this is a rehearsal. Find a time they can make, or ask them to hand over the decision.', draft: 'Hi [name], we need your decision on [topic]. When can you join for 30 minutes, or who can decide for you?' },
  notyet: { title: 'Not yet', label: 'Not yet', size: 30, why: 'If you can’t name the decision, the meeting will spend its time looking for it. Write that sentence first.', draft: 'By the end of this meeting, we will have decided ' },
  nothing: { title: 'You can let it go', label: 'Free time', size: 0, why: 'Nobody needs to decide or know anything. Enjoy the hour.', draft: '' }
};
// answers maps question ids to true or false. Returns the next question, or a verdict.
export function decide(answers = {}) {
  const asked = []; let at = 'personal';
  while (questions[at]) {
    if (typeof answers[at] !== 'boolean') return { question: at, verdict: null, asked };
    asked.push(at); at = answers[at] ? questions[at].yes : questions[at].no;
  }
  return { question: null, verdict: { id: at, ...verdicts[at] }, asked };
}
