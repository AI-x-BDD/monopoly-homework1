(function () {
  'use strict';

  const { tiles, rounds, startingCoins, lapBonus, createGame } = window.IslandRules;
  const { createPractice } = window.IslandPractice;
  const byId = id => document.getElementById(id);
  const board = byId('board');
  const actions = byId('actions');
  const reset = byId('restart');
  const modeButton = byId('mode');
  const scoreboard = byId('scoreboard');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const animals = [
    { icon: '🐰', name: '兔兔' },
    { icon: '🐻', name: '熊熊' },
    { icon: '🐱', name: '貓咪' },
    { icon: '🦊', name: '狐狸' },
  ];
  const edgeLength = tiles.length / 4;
  const boardSize = edgeLength + 1;
  const corners = [[boardSize, boardSize], [boardSize, 1], [1, 1], [1, boardSize]];
  const directions = [[0, -1], [-1, 0], [0, 1], [1, 0]];
  const dicePips = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const pips = byId('dice').children;
  const wait = duration => new Promise(resolve => setTimeout(resolve, duration));
  const rollingFaces = [2, 5, 1, 6, 3, 4, 2];
  let game;
  let practice;
  let mode = 'solo';
  let roster = [];
  let playerCards = [];

  board.style.setProperty('--board-size', boardSize);
  byId('starting-coins').textContent = startingCoins;
  byId('lap-bonus').textContent = lapBonus;

  const cells = tiles.map((tile, index) => {
    const side = Math.floor(index / edgeLength);
    const step = index % edgeLength;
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

  function drawBoard(state, positions = state.players.map(player => player.position), hopping = null) {
    cells.forEach((cell, index) => {
      const tile = tiles[index];
      const owner = state.owners[index];
      cell.dataset.owner = owner ?? '';
      const detail = cell.children[2];
      detail.textContent = owner !== null ? roster[owner].icon : tile.price ? '🪙' + tile.price : tile.kind === 'start' ? '+' + lapBonus : '';
      const description = owner !== null ? roster[owner].name + '擁有，租金 ' + tile.rent + ' 枚'
        : tile.price ? '價格 ' + tile.price + ' 枚金幣' : tile.kind === 'start' ? '經過獲得 ' + lapBonus + ' 枚金幣' : '';
      if (description) detail.setAttribute('aria-label', description);
      else detail.removeAttribute('aria-label');
      const tokens = cell.children[3];
      tokens.replaceChildren();
      positions.forEach((position, player) => {
        if (position !== index) return;
        const token = document.createElement('span');
        token.className = 'token token-' + player + (hopping === player ? ' hopping' : '');
        token.textContent = roster[player].icon;
        token.setAttribute('role', 'img');
        token.setAttribute('aria-label', roster[player].name + '在這裡');
        tokens.append(token);
      });
    });
  }

  function draw(state = game.snapshot()) {
    drawBoard(state);
    byId('round').textContent = '回合 ' + state.round + '／' + rounds;
    state.players.forEach((player, index) => {
      const card = playerCards[index];
      const total = state.phase === 'over';
      card.lastElementChild.textContent = total ? '🏆 ' + state.scores[index] : '🪙 ' + player.coins;
      card.lastElementChild.setAttribute('aria-label', total ? '總分 ' + state.scores[index] : player.coins + ' 枚金幣');
      card.classList.toggle('active', state.active === index && !total);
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
    if (focus && !document.querySelector('dialog[open]')) actions.firstElementChild?.focus({ preventScroll: true });
  }

  function newGame(focus = false) {
    roster = mode === 'solo' ? [{ ...animals[0], name: '你' }, { ...animals[1], computer: true }] : animals.slice(0, Number(mode));
    game = createGame(undefined, roster.length);
    practice = createPractice();
    scoreboard.style.setProperty('--players', roster.length);
    playerCards = roster.map((player, index) => {
      const card = document.createElement('div');
      card.className = 'player';
      card.dataset.player = index;
      const label = document.createElement('span');
      label.textContent = player.icon + ' ' + player.name;
      card.append(label, document.createElement('strong'));
      return card;
    });
    scoreboard.replaceChildren(...playerCards);
    ready(focus);
  }

  function ready(focus) {
    dice(0);
    draw();
    const player = roster[game.snapshot().active];
    say('輪到' + player.name + '囉！', '');
    showActions([['🎲 擲骰子', takeTurn]], focus);
  }

  function describe(result) {
    const { tile, event, lap, die } = result;
    const intro = '🎲 ' + die + ' 點。';
    const bonus = lap ? '繞圈 +' + lapBonus + ' 枚。' : '';
    const details = {
      own: '這是自己的地。',
      start: '準備再繞一圈！',
      rest: '休息一下。',
      offer: '租金 ' + tile.rent + ' 枚。',
      poor: '金幣還不夠買這塊地。',
      rent: event.amount ? '付了 ' + event.amount + ' 枚租金。' : '手上沒有金幣，這次沒付租金。',
    };
    return intro + bonus + details[event.kind];
  }

  async function takeTurn(event) {
    const focus = event?.detail === 0;
    const previous = game.snapshot();
    const result = game.roll();
    if (!result) return;
    const player = roster[result.active];
    showActions([]);
    reset.disabled = true;
    modeButton.disabled = true;
    if (!reducedMotion.matches) {
      say(player.name + '在擲骰子…', '');
      byId('dice').classList.add('rolling');
      for (const face of rollingFaces) {
        dice(face);
        await wait(80);
      }
      byId('dice').classList.remove('rolling');
    }
    dice(result.die);
    say(player.name + '擲出 ' + result.die + ' 點！', '');
    if (!reducedMotion.matches) {
      await wait(220);
      const positions = previous.players.map(player => player.position);
      for (let step = 1; step <= result.die; step++) {
        positions[result.active] = (result.from + step) % tiles.length;
        drawBoard(previous, positions, result.active);
        await wait(280);
      }
    }
    reset.disabled = false;
    modeButton.disabled = false;
    if (result.event.kind === 'surprise') {
      if (player.computer) {
        drawCard(result, focus);
      } else {
        draw();
        say(player.name + '到了小驚喜', result.lap ? '繞圈 +' + lapBonus + ' 枚。' : '');
        showActions([['🎁 抽驚喜卡', event => drawCard(result, event.detail === 0), 'primary card-back']], focus);
      }
      return;
    }
    const detail = describe(result);
    if (result.event.kind === 'rent') {
      finishCoinEvent({ kind: 'rent', delta: -result.event.amount, title: player.name + '到了' + result.tile.name, detail }, focus);
      return;
    }
    if (player.computer && result.event.kind === 'offer') {
      const coins = game.snapshot().players[result.active].coins;
      const purchase = game.choose(coins - result.tile.price >= 2);
      const movement = '🎲 ' + result.die + ' 點。';
      draw();
      say('熊熊到了' + result.tile.name, movement + (result.lap ? '繞圈 +' + lapBonus + ' 枚。' : '') +
        (purchase.bought ? '花了 ' + result.tile.price + ' 枚金幣買地。' : '這次先不買。'));
      continueTurn(focus);
    } else {
      draw();
      if (result.event.kind === 'offer') {
        say('要買' + result.tile.name + '嗎？', detail);
        showActions([
          ['買下來｜🪙 ' + result.tile.price, event => buyLand(true, event.detail === 0)],
          ['先不要', event => buyLand(false, event.detail === 0), 'secondary'],
        ], focus);
      } else {
        say(player.name + '到了' + result.tile.name, detail);
        continueTurn(focus);
      }
    }
  }

  function drawCard(result, focus) {
    const card = game.drawSurprise();
    if (!card) return;
    const player = roster[result.active];
    const treasure = card.amount > 0;
    const title = treasure ? '🪙 ' + player.name + '抽到寶箱！' : '🍪 ' + player.name + '抽到點心卡！';
    const bonus = result.lap ? '繞圈 +' + lapBonus + ' 枚。' : '';
    const message = treasure ? '+' + card.amount + ' 枚金幣！'
      : card.amount < 0 ? '買了小點心，花了 1 枚金幣。' : '金幣不夠，下次再買吧！';
    finishCoinEvent({ kind: 'card', delta: card.amount, title, detail: bonus + message }, focus);
  }

  function buyLand(buy, focus) {
    const result = game.choose(buy);
    if (!result) return;
    finishCoinEvent({
      kind: 'buy',
      delta: buy ? -result.tile.price : 0,
      title: buy ? '買到了！' : '留著金幣吧！',
      detail: buy ? result.tile.name + '是你的了。' : '你決定先不買' + result.tile.name + '。',
    }, focus);
  }

  function finishCoinEvent({ kind, delta, title, detail }, focus) {
    const state = game.snapshot();
    const before = state.players[state.active].coins - delta;
    const question = practice.offer({
      kind, before, delta, round: state.round,
      computer: roster[state.active].computer,
      enabled: byId('practice-enabled').checked,
    });
    if (!question) {
      draw(state);
      say(title, detail);
      continueTurn(focus);
      return;
    }

    drawBoard(state);
    const balance = playerCards[state.active].lastElementChild;
    balance.textContent = '🪙 ' + before;
    balance.setAttribute('aria-label', before + ' 枚金幣');
    const expression = before + (delta < 0 ? ' − ' : ' + ') + Math.abs(delta);
    const situation = { buy: '買地', rent: '付租金', card: '驚喜卡' }[kind];
    say(expression + ' = ?', situation + '後有幾枚金幣？');
    function reveal(value, event) {
      draw(state);
      const answer = expression + ' = ' + question.answer;
      say(value === question.answer ? '答對了！' : '來看答案', answer + '。' + detail);
      continueTurn(event.detail === 0);
    }
    showActions([
      ...question.options.map(value => [String(value), event => reveal(value, event)]),
      ['看答案', event => reveal(null, event), 'secondary'],
    ], focus);
  }

  function continueTurn(focus) {
    const { active, round } = game.snapshot();
    const lastPlayer = active === roster.length - 1;
    const next = roster[(active + 1) % roster.length];
    const label = lastPlayer && round === rounds ? '看看最後分數' :
      mode === 'solo' ? (next.computer ? '換熊熊擲骰子' : '下一回合') : '換' + next.name;
    showActions([[label, event => {
      game.endTurn();
      const state = game.snapshot();
      const nextFocus = event.detail === 0;
      if (state.phase === 'over') {
        showResults(state, nextFocus);
      } else if (next.computer) {
        draw(state);
        takeTurn(event);
      } else {
        ready(nextFocus);
      }
    }]], focus);
  }

  function showResults(state, focus) {
    draw(state);
    const topScore = Math.max(...state.scores);
    const winners = roster.filter((_, index) => state.scores[index] === topScore);
    if (winners.length === 1) {
      say(winners[0].name + '贏了！🎉', '總分 ' + topScore);
    } else {
      const tied = winners.length === roster.length ? '大家' : winners.map(player => player.name).join('、');
      say('平手！', tied + '同得 ' + topScore + ' 分。');
    }
    showActions([['再玩一次', event => newGame(event.detail === 0)]], focus);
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
  modeButton.addEventListener('click', () => {
    const dialog = byId('mode-dialog');
    dialog.returnValue = '';
    dialog.showModal();
  });
  byId('mode-dialog').addEventListener('close', event => {
    const selected = event.currentTarget.returnValue;
    if (['solo', '2', '3', '4'].includes(selected)) {
      mode = selected;
      newGame(true);
    }
  });
  newGame();
}());
