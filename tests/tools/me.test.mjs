import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { topics, commonGround, hello, INTRO, ROLE } from '../../assets/tools/me.mjs';
import { tools } from '../../assets/js/webmcp.mjs';

const url = (path) => new URL(`../../${path}`, import.meta.url);
const read = (path) => readFileSync(url(path), 'utf8');

test('every book named really has five stars', () => {
  const { books } = JSON.parse(read('assets/data/books.json'));
  for (const topic of topics) for (const title of topic.books || []) {
    assert.equal(books.find((book) => book.title.startsWith(title))?.rating, 5, title);
    assert.ok(topic.say.replaceAll('’', "'").includes(title), `${topic.id} names ${title}`);
  }
});

test('the introduction matches the about page', () => {
  const about = read('about.md');
  for (const fact of ['Founding Principal Software Engineer', 'ZEPIC', 'Chennai', 'Staff Engineer', 'Freshworks', 'Freshchat']) { assert.ok(about.includes(fact)); assert.ok(INTRO.includes(fact)); }
  assert.ok(read('tools/common-ground.html').includes(ROLE));
});

test('every link goes to a page on this site', () => {
  const posts = ['2016-03-26-how-to-assemble-a-rockstar-team', '2017-01-27-a-ride-to-nowhere'];
  for (const { path } of topics) assert.ok(['', 'about/', 'books/', 'finance/', 'tools/history/'].includes(path) || posts.some((post) => post.endsWith(path.slice(0, -1)) && existsSync(url(`_posts/${post}.md`))), path);
});

test('greetings read naturally', () => {
  assert.match(hello([]), /say hello/);
  assert.match(hello(commonGround(['java'])), /both into Java\. /);
  assert.match(hello(commonGround(['history', 'java', 'fiction', 'writing'])), /both into Java, history and fiction\. /);
  assert.throws(() => commonGround(['golf']), RangeError);
});

test('the WebMCP action offers the same interests', async () => {
  const tool = tools.find((item) => item.name === 'find_common_ground');
  assert.deepEqual(tool.inputSchema.properties.interests.items.enum, topics.map((topic) => topic.id));
  assert.equal((await tool.execute({})).shared.length, topics.length);
  assert.deepEqual((await tool.execute({ interests: ['history'] })).shared.map((item) => item.interest), ['History']);
  await assert.rejects(tool.execute({ interests: ['golf'] }), RangeError); await assert.rejects(tool.execute({ interests: 'history' }), TypeError);
});
