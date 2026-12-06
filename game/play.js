(function () {
  'use strict';

  const { tiles, rounds, createGame } = window.IslandRules;
  const byId = id => document.getElementById(id);
  const board = byId('board');
  const actions = byId('actions');
  const reset = byId('restart');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const marks = ['🐰', '🐻'];
  const names = ['你', '熊熊'];
  const playerCards = document.querySelectorAll('.player');
  const scoreLabels = [byId('human-score'), byId('bear-score')];
  const corners = [[5, 5], [5, 1], [1, 1], [1, 5]];
  const directions = [[0, -1], [-1, 0], [0, 1], [1, 0]];
  const dicePips = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const pips = byId('dice').children;
  let game;

  const cells = tiles.map((tile, index) => {
    const side = Math.floor(index / 4);
    const step = index % 4;
    const [row, column] = corners[side].map((value, axis) => value + directions[side][axis] * step);
    const cell = document.createElement('div');
    cell.className = 'tile ' + (tile.kind || 'land') + ' coast-' + side;
    cell.style.gridArea = row + ' / ' + column;
    cell.innerHTML = '<span class="tile-icon" aria-hidden="true"></span><strong></strong><small></small><div class="tokens"></div>';
    cell.children[0].textContent = tile.icon;
    cell.children[1].textContent = tile.name;
    board.append(cell);
    return cell;
  });

  function drawBoard(state, positions = state.players.map(player => player.position)) {
    cells.forEach((cell, index) => {
      const tile = tiles[index];
      const owner = state.owners[index];
      cell.dataset.owner = owner ?? '';
      const detail = cell.children[2];
      detail.textContent = owner !== null ? marks[owner] + ' 的地' : tile.price ? '🪙 ' + tile.price : tile.kind === 'start' ? '+3 金幣' : '';
      if (owner !== null) detail.setAttribute('aria-label', names[owner] + '擁有，租金 ' + tile.rent + ' 枚');
      else detail.removeAttribute('aria-label');
      const tokens = cell.children[3];
      tokens.replaceChildren();
      positions.forEach((position, player) => {
        if (position !== index) return;
        const token = document.createElement('span');
        token.className = 'token token-' + player;
        token.textContent = marks[player];
        token.setAttribute('role', 'img');
        token.setAttribute('aria-label', names[player] + '在這裡');
        tokens.append(token);
      });
    });
  }

  function draw(state = game.snapshot()) {
    drawBoard(state);
    byId('round').textContent = '第 ' + state.round + '／' + rounds + ' 回合';
    byId('progress').replaceChildren(...Array.from({ length: rounds }, (_, index) => {
      const dot = document.createElement('span');
      if (index < state.round) dot.className = 'filled';
      return dot;
    }));
    state.players.forEach((player, index) => {
      scoreLabels[index].textContent = '🪙 ' + player.coins + ' 枚｜總分 ' + state.scores[index];
      playerCards[index].classList.toggle('active', state.active === index && state.phase !== 'over');
    });
  }

  function dice(face) {
    Array.from(pips).forEach((pip, i) => pip.classList.toggle('visible', dicePips[face].includes(i)));
  }

  function say(title, detail) {
    byId('status').textContent = title;
    byId('message').textContent = detail;
  }

  function showActions(items, focus = false) {
    actions.replaceChildren();
    items.forEach(([label, callback, style = 'primary']) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = style;
      button.textContent = label;
      button.addEventListener('click', callback);
      actions.append(button);
    });
    if (focus) actions.firstElementChild?.focus({ preventScroll: true });
  }

  function newGame(focus = false) {
    game = createGame();
    dice(0);
    draw();
    say('輪到你囉！', '按下擲骰子，看看要走幾格。');
    showActions([['🎲 擲骰子', takeTurn]], focus === true);
  }

  function describe(result) {
    const { active, tile, event, lap, die } = result;
    const intro = names[active] + '擲出 ' + die + ' 點，走到' + tile.name + '。';
    const bonus = lap ? '經過起點，拿到 3 枚金幣。' : '';
    const details = {
      own: '這是自己的地。',
      start: '準備再繞一圈！',
      rest: '在這裡休息一下。',
      offer: '買地要 ' + tile.price + ' 枚，租金是 ' + tile.rent + ' 枚。',
      poor: '金幣還不夠買這塊地。',
      rent: event.amount ? '付了 ' + event.amount + ' 枚租金。' : '手上沒有金幣，這次沒付租金。',
      surprise: event.amount > 0 ? '發現寶箱，拿到 ' + event.amount + ' 枚金幣！' :
        event.amount < 0 ? '買了小點心，花了 1 枚金幣。' : '看見小點心，下次有金幣再買吧！',
    };
    return intro + bonus + details[event.kind];
  }

  async function takeTurn(event) {
    const focus = event?.detail === 0;
    const previous = game.snapshot();
    const result = game.roll();
    if (!result) return;
    showActions([]);
    reset.disabled = true;
    dice(result.die);
    say(names[result.active] + '擲出 ' + result.die + ' 點！', '正在走格子…');
    if (!reducedMotion.matches) {
      const positions = previous.players.map(player => player.position);
      for (let step = 1; step <= result.die; step++) {
        await new Promise(resolve => setTimeout(resolve, 125));
        positions[result.active] = (result.from + step) % tiles.length;
        drawBoard(previous, positions);
      }
    }
    const detail = describe(result);
    reset.disabled = false;
    if (result.active === 1 && result.event.kind === 'offer') {
      const coins = game.snapshot().players[1].coins;
      const purchase = game.choose(coins - result.tile.price >= 2);
      const movement = names[1] + '擲出 ' + result.die + ' 點，走到' + result.tile.name + '。';
      draw();
      say('熊熊走完囉！', movement + (result.lap ? '經過起點，拿到 3 枚金幣。' : '') +
        (purchase.bought ? '花了 ' + result.tile.price + ' 枚金幣買地。' : '這次先不買。'));
      continueTurn(focus);
    } else {
      draw();
      if (result.event.kind === 'offer') {
        say('要買' + result.tile.name + '嗎？', detail);
        showActions([
          ['買下來｜🪙 ' + result.tile.price, () => buyLand(true, focus)],
          ['先不要', () => buyLand(false, focus), 'secondary'],
        ], focus);
      } else {
        say(result.tile.icon + ' ' + result.tile.name, detail);
        continueTurn(focus);
      }
    }
  }

  function buyLand(buy, focus) {
    const result = game.choose(buy);
    if (!result) return;
    draw();
    say(buy ? '買到了！' : '留著金幣吧！', buy ? result.tile.name + '是你的了。' : '你決定先不買' + result.tile.name + '。');
    continueTurn(focus);
  }

  function continueTurn(focus) {
    const { active, round } = game.snapshot();
    if (active === 0) {
      showActions([['換熊熊擲骰子', async event => {
        game.endTurn();
        draw();
        await takeTurn(event);
      }]], focus);
    } else {
      showActions([[round === rounds ? '看看最後分數' : '下一回合', event => {
        game.endTurn();
        draw();
        const state = game.snapshot();
        if (state.phase === 'over') {
          const [you, bear] = state.scores;
          say(you === bear ? '平手！' : you > bear ? '你贏了！🎉' : '熊熊贏了！', '你的總分是 ' + you + '，熊熊的總分是 ' + bear + '。');
          showActions([['再玩一次', e => newGame(e.detail === 0)]], event.detail === 0);
        } else {
          dice(0);
          say('輪到你囉！', '按下擲骰子，繼續環島。');
          showActions([['🎲 擲骰子', takeTurn]], event.detail === 0);
        }
      }]], focus);
    }
  }

  byId('help').addEventListener('click', () => byId('instructions').showModal());
  reset.addEventListener('click', () => {
    const dialog = byId('reset-dialog');
    dialog.returnValue = '';
    dialog.showModal();
  });
  byId('reset-dialog').addEventListener('close', event => {
    if (event.currentTarget.returnValue === 'reset') newGame(true);
  });
  newGame();
}());
