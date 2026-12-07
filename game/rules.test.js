const assert = require('node:assert/strict');
const test = require('node:test');
const { tiles, rounds, createGame } = require('./rules.js');

test('環島棋盤有 24 格，兩位玩家各有 24 枚金幣', () => {
  const state = createGame().snapshot();
  assert.equal(tiles.length, 24);
  assert.equal(tiles[0].kind, 'start');
  assert.deepEqual(state.players, [{ coins: 24, position: 0 }, { coins: 24, position: 0 }]);
});

test('買地會扣款並登記所有權，下一位玩家踩到會轉付租金', () => {
  const game = createGame(() => 0);
  assert.equal(game.roll().event.kind, 'offer');
  assert.equal(game.endTurn(), false);
  game.choose(true);
  assert.equal(game.snapshot().owners[1], 0);
  assert.deepEqual(game.snapshot().players.map(player => player.coins), [21, 24]);
  assert.deepEqual(game.snapshot().scores, [24, 24]);
  game.endTurn();
  assert.deepEqual(game.roll().event, { kind: 'rent', amount: 1 });
  assert.deepEqual(game.snapshot().players.map(player => player.coins), [22, 23]);
});

test('略過購地會保留金幣，另一位玩家仍能買地', () => {
  const game = createGame(() => 0);
  game.roll();
  game.choose(false);
  assert.equal(game.snapshot().owners[1], null);
  assert.equal(game.snapshot().players[0].coins, 24);
  game.endTurn();
  assert.equal(game.roll().event.kind, 'offer');
});

test('踏上驚喜格後等待玩家抽卡，且卡片只結算一次', () => {
  const values = [0.4, 0.95];
  const game = createGame(() => values.shift());
  assert.equal(game.roll().event.kind, 'surprise');
  assert.equal(game.snapshot().players[0].coins, 24);
  assert.deepEqual(values, [0.95]);
  assert.equal(game.endTurn(), false);
  assert.equal(game.roll(), null);
  assert.deepEqual(game.drawSurprise(), { amount: 3 });
  assert.equal(game.snapshot().players[0].coins, 27);
  assert.equal(game.drawSurprise(), null);
  assert.equal(game.snapshot().players[0].coins, 27);
  assert.ok(game.endTurn());
});

test('走過新增區段並繞回起點時，每圈只發一次獎勵', () => {
  const game = createGame(() => 0.95);
  for (const expectedPosition of [6, 12, 18, 0]) {
    for (let player = 0; player < 2; player++) {
      const result = game.roll();
      assert.equal(result.to, expectedPosition);
      assert.equal(result.lap, expectedPosition === 0);
      if (game.snapshot().phase === 'buy') game.choose(false);
      game.endTurn();
    }
  }
  assert.deepEqual(game.snapshot().players.map(player => player.coins), [29, 29]);
});

test('兩位玩家各完成第八回合後結算並停止擲骰', () => {
  const game = createGame(() => 0);
  for (let round = 1; round <= rounds; round++) {
    for (let player = 0; player < 2; player++) {
      assert.equal(game.snapshot().round, round);
      assert.equal(game.snapshot().active, player);
      assert.ok(game.roll());
      if (game.snapshot().phase === 'buy') game.choose(false);
      if (game.snapshot().phase === 'draw') game.drawSurprise();
      assert.ok(game.endTurn());
    }
  }
  assert.equal(game.snapshot().phase, 'over');
  assert.equal(game.roll(), null);
});

for (const count of [3, 4]) {
  test(count + ' 人依序換手，每輪最後一位玩完才進下一輪', () => {
    const game = createGame(() => 0, count);
    assert.equal(game.snapshot().players.length, count);
    for (let round = 1; round <= rounds; round++) {
      for (let player = 0; player < count; player++) {
        const state = game.snapshot();
        assert.equal(state.round, round);
        assert.equal(state.active, player);
        assert.equal(state.players[player].position, round - 1);
        assert.ok(game.roll());
        if (game.snapshot().phase === 'buy') game.choose(false);
        if (game.snapshot().phase === 'draw') game.drawSurprise();
        assert.ok(game.endTurn());
      }
    }
    assert.equal(game.snapshot().phase, 'over');
    assert.equal(game.snapshot().scores.length, count);
    assert.equal(game.roll(), null);
  });
}

test('第四位玩家買地後，第一位玩家踩到會把租金付給第四位', () => {
  const rolls = [0, 0, 0, 0.2, 0];
  const game = createGame(() => rolls.shift(), 4);
  for (let player = 0; player < 3; player++) {
    game.roll();
    game.choose(false);
    game.endTurn();
  }
  assert.equal(game.roll().to, 2);
  game.choose(true);
  game.endTurn();
  assert.deepEqual(game.roll().event, { kind: 'rent', amount: 2 });
  assert.equal(game.snapshot().owners[2], 3);
  assert.deepEqual(game.snapshot().players.map(player => player.coins), [22, 24, 24, 22]);
});
