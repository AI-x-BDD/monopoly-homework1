const assert = require('node:assert/strict');
const test = require('node:test');
const { createPractice } = require('./practice.js');

test('買地、付租和抽卡的題目使用實際增減額，答案選項不重複', () => {
  const practice = createPractice();
  const events = [
    { kind: 'buy', before: 24, delta: -3, round: 1 },
    { kind: 'rent', before: 2, delta: -2, round: 3 },
    { kind: 'card', before: 18, delta: 3, round: 5 },
  ];
  for (const event of events) {
    const question = practice.offer(event);
    assert.equal(question.answer, event.before + event.delta);
    assert.equal(question.options.length, 3);
    assert.equal(new Set(question.options).size, 3);
    assert.ok(question.options.includes(question.answer));
    assert.ok(question.options.every(option => option >= 0));
  }
});

test('整局最多三題，同一回合不連續出題', () => {
  const practice = createPractice();
  const event = { kind: 'card', before: 18, delta: -1 };
  assert.ok(practice.offer({ ...event, round: 1 }));
  assert.equal(practice.offer({ ...event, round: 1 }), null);
  assert.equal(practice.offer({ ...event, round: 2 }), null);
  assert.ok(practice.offer({ ...event, round: 3 }));
  assert.ok(practice.offer({ ...event, round: 5 }));
  assert.equal(practice.offer({ ...event, round: 8 }), null);
  assert.ok(createPractice().offer({ ...event, round: 1 }));
});

test('電腦、關閉練習、金幣沒有改變，或其他遊戲事件都不出題', () => {
  const practice = createPractice();
  const event = { kind: 'rent', before: 2, delta: -1, round: 2 };
  assert.equal(practice.offer({ ...event, computer: true }), null);
  assert.equal(practice.offer({ ...event, enabled: false }), null);
  assert.equal(practice.offer({ ...event, delta: 0 }), null);
  assert.equal(practice.offer({ ...event, kind: 'lap' }), null);
  assert.ok(practice.offer(event));
});
