(function () {
  'use strict';

  const rounds = 8;
  const startingCoins = 24;
  const lapBonus = 5;
  const tiles = [
    { name: '起點', icon: '🚩', kind: 'start' },
    { name: '草莓園', icon: '🍓', price: 3, rent: 1 },
    { name: '風車田', icon: '🌾', price: 4, rent: 2 },
    { name: '小驚喜', icon: '🎁', kind: 'surprise' },
    { name: '野餐地', icon: '🧺', kind: 'rest' },
    { name: '冰店', icon: '🍦', price: 4, rent: 2 },
    { name: '貝殼灣', icon: '🐚', price: 5, rent: 2 },
    { name: '小驚喜', icon: '🎁', kind: 'surprise' },
    { name: '小燈塔', icon: '💡', kind: 'rest' },
    { name: '花花園', icon: '🌻', price: 3, rent: 1 },
    { name: '麵包店', icon: '🥐', price: 5, rent: 2 },
    { name: '小驚喜', icon: '🎁', kind: 'surprise' },
    { name: '觀景台', icon: '🔭', kind: 'rest' },
    { name: '魚魚池', icon: '🐟', price: 4, rent: 2 },
    { name: '果汁店', icon: '🧃', price: 5, rent: 2 },
    { name: '小驚喜', icon: '🎁', kind: 'surprise' },
    { name: '蜂蜜站', icon: '🍯', price: 6, rent: 2 },
    { name: '蘑菇屋', icon: '🍄', price: 5, rent: 2 },
    { name: '竹林', icon: '🎋', kind: 'rest' },
    { name: '星星坡', icon: '⭐', price: 7, rent: 3 },
    { name: '小驚喜', icon: '🎁', kind: 'surprise' },
    { name: '西瓜田', icon: '🍉', price: 5, rent: 2 },
    { name: '彩虹橋', icon: '🌈', kind: 'rest' },
    { name: '茶茶店', icon: '🍵', price: 6, rent: 2 },
  ];

  function createGame(random = Math.random, playerCount = 2) {
    if (!Number.isInteger(playerCount) || playerCount < 2 || playerCount > 4) {
      throw new RangeError('玩家人數必須是 2 到 4 人');
    }
    const players = Array.from({ length: playerCount }, () => ({ coins: startingCoins, position: 0 }));
    const owners = Array(tiles.length).fill(null);
    let round = 1;
    let active = 0;
    let phase = 'roll';

    function score(index) {
      return players[index].coins + tiles.reduce((sum, tile, spot) =>
        owners[spot] === index ? sum + tile.price : sum, 0);
    }

    return {
      snapshot() {
        return { players: players.map(player => ({ ...player })), owners: [...owners], round, active, phase,
          scores: players.map((_, index) => score(index)) };
      },
      roll() {
        if (phase !== 'roll') return null;
        const player = players[active];
        const die = 1 + Math.floor(random() * 6);
        const from = player.position;
        const lap = from + die >= tiles.length;
        player.position = (from + die) % tiles.length;
        if (lap) player.coins += lapBonus;
        const tile = tiles[player.position];
        const owner = owners[player.position];
        let event = { kind: tile.kind || 'own', amount: 0 };
        phase = 'end';
        if (tile.kind === 'surprise') {
          phase = 'draw';
        } else if (tile.price && owner === null) {
          if (player.coins >= tile.price) {
            phase = 'buy';
            event = { kind: 'offer', amount: tile.price };
          } else {
            event = { kind: 'poor', amount: tile.price };
          }
        } else if (tile.price && owner !== active) {
          const amount = Math.min(player.coins, tile.rent);
          player.coins -= amount;
          players[owner].coins += amount;
          event = { kind: 'rent', amount };
        }
        return { active, from, to: player.position, die, lap, tile, event };
      },
      choose(buy) {
        if (phase !== 'buy') return null;
        const player = players[active];
        const tile = tiles[player.position];
        if (buy) {
          player.coins -= tile.price;
          owners[player.position] = active;
        }
        phase = 'end';
        return { bought: buy, tile };
      },
      drawSurprise() {
        if (phase !== 'draw') return null;
        const player = players[active];
        const cardEffect = [player.coins > 0 ? -1 : 0, 2, 3];
        const amount = cardEffect[Math.floor(random() * cardEffect.length)];
        player.coins += amount;
        phase = 'end';
        return { amount };
      },
      endTurn() {
        if (phase !== 'end') return false;
        if (active < players.length - 1) {
          active += 1;
          phase = 'roll';
        } else if (round === rounds) {
          phase = 'over';
        } else {
          active = 0;
          round += 1;
          phase = 'roll';
        }
        return true;
      },
    };
  }

  const rules = { tiles, rounds, startingCoins, lapBonus, createGame };
  if (typeof module === 'object' && module.exports) module.exports = rules;
  else window.IslandRules = rules;
}());
