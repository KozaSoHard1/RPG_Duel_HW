const fighterTypes = [
  { type: Warrior, name: 'Воин' },
  { type: Archer, name: 'Лучник' },
  { type: Mage, name: 'Маг' },
  { type: Dwarf, name: 'Гном' },
  { type: Crossbowman, name: 'Арбалетчик' },
  { type: Demiurge, name: 'Демиург' }
];

const fightersContainer = document.querySelector('#fighters');
const arena = document.querySelector('#arena');
const log = document.querySelector('#log');
const startButton = document.querySelector('#start');
const stepButton = document.querySelector('#step');
const resetButton = document.querySelector('#reset');
const speedSelect = document.querySelector('#speed');
let selected = fighterTypes.map(() => true);
let roster = [];
let battle;
let timer = null;
let eventCount = 0;

function addElement(parent, tag, className, text = '') {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

function showLog(message) {
  if (eventCount === 0) {
    log.replaceChildren();
  }

  eventCount += 1;
  const item = addElement(log, 'li', '');
  addElement(item, 'span', '', String(battle.turnCount));
  addElement(item, 'span', '', message);
  document.querySelector('#log-count').textContent = 'Событий: ' + eventCount;
  log.scrollTop = log.scrollHeight;
}

function showStat(row, value, maxValue, className) {
  const stat = addElement(row, 'td', 'stat');
  const bar = addElement(stat, 'div', 'bar');
  const fill = addElement(bar, 'span', className);

  fill.style.width = maxValue === Infinity ? '100%' : (value / maxValue * 100) + '%';
  const text = value === Infinity ? '∞' : formatAmount(value) + '/' + maxValue;
  addElement(stat, 'span', 'stat-value', text);
}

function showFighters() {
  fightersContainer.replaceChildren();

  roster.forEach((player, i) => {
    const row = addElement(fightersContainer, 'tr', 'fighter');
    row.classList.toggle('is-active', battle.activePlayer === player);
    row.classList.toggle('is-excluded', !selected[i]);
    row.classList.toggle('is-dead', player.isDead());

    const identity = addElement(row, 'td', 'fighter-identity');
    drawPortrait(identity, i, 'emblem');
    addElement(identity, 'span', 'fighter-name', player.name);

    showStat(row, player.life, player.maxLife, 'health-bar');
    showStat(row, player.magic, player.maxMagic, 'magic-bar');
    addElement(row, 'td', '', player.weapon.name);
    showStat(row, player.weapon.durability, player.weapon.initDurability, 'weapon-bar');
    addElement(row, 'td', 'number-cell', String(player.weapon.range));

    const selection = addElement(row, 'td', 'number-cell');
    const checkbox = addElement(selection, 'input', '');
    checkbox.type = 'checkbox';
    checkbox.checked = selected[i];
    checkbox.disabled = battle.turnCount > 0 || timer !== null;
    checkbox.setAttribute('aria-label', 'Включить в бой: ' + player.name);
    checkbox.addEventListener('change', () => {
      selected[i] = checkbox.checked;
      resetBattle();
    });
  });
}

function showArena() {
  arena.replaceChildren();
  const players = battle.players;
  const positions = players.map(player => player.position);
  const minPosition = Math.min(0, ...positions);
  const maxPosition = Math.max(12, ...positions);
  const columns = maxPosition - minPosition + 1;
  arena.style.setProperty('--columns', columns);

  const axis = addElement(arena, 'div', 'axis');
  for (let position = minPosition; position <= maxPosition; position++) {
    addElement(axis, 'span', '', String(position));
  }

  roster.forEach((player, i) => {
    if (!selected[i]) {
      return;
    }

    const row = addElement(arena, 'div', 'arena-row');
    addElement(row, 'span', 'arena-label', player.name);
    const track = addElement(row, 'div', 'arena-track');
    const marker = drawPortrait(track, i, 'arena-marker');

    marker.style.gridColumn = player.position - minPosition + 1;
    marker.classList.toggle('is-dead', player.isDead());
    marker.classList.toggle('is-active', battle.activePlayer === player && !player.isDead());
    addElement(row, 'span', 'position', String(player.position));
  });
}

function render() {
  showFighters();
  showArena();

  const alive = battle.getAlivePlayers().length;
  const total = battle.players.length;
  document.querySelector('#alive-count').textContent = 'В строю: ' + alive + ' из ' + total;
  document.querySelector('#turn-count').textContent = battle.turnCount;

  const ready = total >= 2 && !battle.isFinished();
  const running = timer !== null;
  startButton.disabled = !ready;
  stepButton.disabled = !ready || running;
  if (battle.turnCount && battle.isFinished()) {
    startButton.textContent = 'Бой завершён';
  } else if (running) {
    startButton.textContent = 'Пауза';
  } else {
    startButton.textContent = battle.turnCount ? 'Продолжить' : 'Начать бой';
  }

  const status = document.querySelector('#status');
  const result = document.querySelector('#result');

  if (total < 2) {
    status.textContent = 'Выберите бойцов';
    result.textContent = 'Для боя нужно хотя бы два участника.';
  } else if (battle.isFinished()) {
    const winner = battle.getWinner();
    status.textContent = 'Бой завершён';
    result.textContent = winner ? 'Победитель: ' + winner.name : 'Ничья.';
  } else {
    status.textContent = running ? 'Бой идёт' : battle.turnCount ? 'Пауза' : 'Ожидание боя';
    result.textContent = battle.turnCount ? 'Последний ход: ' + battle.activePlayer.name : '';
  }
}

function stopBattle() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function nextTurn() {
  if (battle.players.length < 2 || battle.isFinished()) {
    return;
  }

  battle.step();

  if (battle.isFinished()) {
    stopBattle();
    const winner = battle.getWinner();
    showLog(winner ? 'Победитель: ' + winner.name : 'Ничья.');
  }

  render();
}

function startBattle() {
  if (timer !== null) {
    stopBattle();
  } else if (battle.players.length >= 2 && !battle.isFinished()) {
    timer = setInterval(nextTurn, Number(speedSelect.value));
  }

  render();
}

function resetBattle() {
  stopBattle();
  roster = fighterTypes.map((fighter, i) => {
    const player = new fighter.type(i * 2, fighter.name);
    player.logger = showLog;
    return player;
  });

  battle = new Battle(roster.filter((player, i) => selected[i]));
  eventCount = 0;
  log.replaceChildren();
  addElement(log, 'li', 'empty-log', 'Бой ещё не начался.');
  document.querySelector('#log-count').textContent = 'Событий: 0';
  render();
}

startButton.addEventListener('click', startBattle);
stepButton.addEventListener('click', nextTurn);
resetButton.addEventListener('click', resetBattle);
speedSelect.addEventListener('change', () => {
  if (timer !== null) {
    stopBattle();
    startBattle();
  }
});

resetBattle();
