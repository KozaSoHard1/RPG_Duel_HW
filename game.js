// Задача 1

class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    this.durability = Math.max(0, this.durability - Math.max(0, damage));
  }

  getDamage() {
    if (this.isBroken()) {
      return 0;
    }

    if (this.durability >= this.initDurability * 0.3) {
      return this.attack;
    }

    return this.attack / 2;
  }

  isBroken() {
    return this.durability <= 0;
  }
}

class Arm extends Weapon {
  constructor() {
    super('Рука', 1, Infinity, 1);
  }

  takeDamage(damage) {
  }
}

class Bow extends Weapon {
  constructor() {
    super('Лук', 10, 200, 3);
  }
}

class Sword extends Weapon {
  constructor() {
    super('Меч', 25, 500, 1);
  }
}

class Knife extends Weapon {
  constructor() {
    super('Нож', 5, 300, 1);
  }
}

class Staff extends Weapon {
  constructor() {
    super('Посох', 8, 300, 2);
  }
}

class LongBow extends Bow {
  constructor() {
    super();
    this.name = 'Длинный лук';
    this.attack = 15;
    this.range = 4;
  }
}

class Axe extends Sword {
  constructor() {
    super();
    this.name = 'Секира';
    this.attack = 27;
    this.durability = 800;
    this.initDurability = 800;
  }
}

class StormStaff extends Staff {
  constructor() {
    super();
    this.name = 'Посох Бури';
    this.attack = 10;
    this.range = 3;
  }
}

function formatAmount(value) {
  return value.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
}

class Player {
  constructor(position, name) {
    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();

    this.position = position;
    this.name = name;
    this.maxLife = this.life;
    this.maxMagic = this.magic;
    this.logger = console.log;
  }

  log(message) {
    this.logger(message);
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    distance = Math.max(1, distance);
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - Math.max(0, damage));
  }

  isDead() {
    return this.life === 0;
  }

  // Задача 2

  moveLeft(distance) {
    this.position -= Math.min(Math.abs(distance), this.speed);
  }

  moveRight(distance) {
    this.position += Math.min(Math.abs(distance), this.speed);
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.log(this.name + ' блокирует удар.');
      this.checkWeapon();
      return;
    }

    if (this.dodged()) {
      this.log(this.name + ' уклоняется от атаки.');
      return;
    }

    const oldLife = this.life;
    const oldMagic = this.magic;
    this.takeDamage(damage);
    if (oldLife > this.life) {
      this.log(this.name + ' получает ' + formatAmount(oldLife - this.life) + ' урона.');
    }

    if (oldMagic !== this.magic) {
      this.log(this.name + ' расходует ' + formatAmount(oldMagic - this.magic) + ' маны.');
    }

    if (this.isDead()) {
      this.log(this.name + ' выбывает из боя.');
    }
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    const oldName = this.weapon.name;
    if (this.weapon instanceof Knife) {
      this.weapon = new Arm();
    } else {
      this.weapon = new Knife();
    }

    this.log(this.name + ' меняет оружие: ' + oldName + ' → ' + this.weapon.name + '.');
  }

  tryAttack(enemy) {
    if (this.isDead() || !enemy || enemy.isDead() || enemy === this) {
      return false;
    }

    this.checkWeapon();
    const samePosition = this.position === enemy.position;
    const distance = Math.max(1, Math.abs(this.position - enemy.position));

    if (distance > this.weapon.range) {
      return false;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    let damage = this.getDamage(distance);

    if (samePosition) {
      enemy.position += 1;
      damage *= 2;
      this.log(enemy.name + ' отлетает на клетку вправо.');
    }

    this.log('Атака: ' + this.name + ' → ' + enemy.name);
    enemy.takeAttack(damage);
    this.checkWeapon();
    return true;
  }

  chooseEnemy(players) {
    let enemy = null;

    for (const player of players) {
      if (player !== this && !player.isDead() && (!enemy || player.life < enemy.life)) {
        enemy = player;
      }
    }

    return enemy;
  }

  moveToEnemy(enemy) {
    const distance = enemy.position - this.position;
    const movement = Math.max(0, Math.abs(distance) - this.weapon.range);

    if (movement > 0) {
      const oldPosition = this.position;
      this.move(Math.sign(distance) * movement);
      this.log(this.name + ' перемещается: ' + oldPosition + ' → ' + this.position + '.');
    }
  }

  turn(players) {
    if (this.isDead()) {
      return;
    }

    this.checkWeapon();
    const enemy = this.chooseEnemy(players);
    if (enemy) {
      this.moveToEnemy(enemy);
      this.tryAttack(enemy);
    }
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.maxLife = this.life;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (this.life < this.maxLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      const absorbed = Math.min(this.magic, damage);
      this.magic -= absorbed;
      damage -= absorbed;
    }

    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.maxLife = this.life;
    this.magic = 35;
    this.maxMagic = this.magic;
    this.attack = 5;

    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
  }

  getDamage(distance) {
    distance = Math.max(1, distance);
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() * distance / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.maxLife = this.life;
    this.magic = 100;
    this.maxMagic = this.magic;
    this.attack = 5;

    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
  }

  takeDamage(damage) {
    if (this.magic > this.maxMagic / 2) {
      this.magic -= 12;
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.maxLife = this.life;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.hitCount = 0;
  }

  takeDamage(damage) {
    this.hitCount += 1;
    if (this.hitCount % 6 === 0 && this.getLuck() > 0.5) {
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.maxLife = this.life;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.maxLife = this.life;
    this.magic = 120;
    this.maxMagic = this.magic;
    this.attack = 6;

    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    const damage = super.getDamage(distance);
    if (this.magic > 0 && this.getLuck() > 0.6) {
      return damage * 1.5;
    }

    return damage;
  }
}

class Battle {
  constructor(players, maxTurns = 10000) {
    this.players = players;
    this.maxTurns = maxTurns;
    this.turnCount = 0;
    this.nextIndex = 0;
    this.activePlayer = null;
  }

  getAlivePlayers() {
    return this.players.filter(player => !player.isDead());
  }

  isFinished() {
    return this.getAlivePlayers().length <= 1 || this.turnCount >= this.maxTurns;
  }

  getWinner() {
    const alive = this.getAlivePlayers();
    return alive.length === 1 ? alive[0] : null;
  }

  step() {
    if (this.isFinished()) {
      return false;
    }

    while (this.players[this.nextIndex].isDead()) {
      this.nextIndex = (this.nextIndex + 1) % this.players.length;
    }

    this.activePlayer = this.players[this.nextIndex];
    this.nextIndex = (this.nextIndex + 1) % this.players.length;
    this.turnCount += 1;
    this.activePlayer.turn(this.getAlivePlayers());
    return true;
  }
}

function play(players) {
  const battle = new Battle(players);

  while (!battle.isFinished()) {
    battle.step();
  }

  const winner = battle.getWinner();
  console.log(winner ? 'Победитель: ' + winner.name : 'Ничья.');
  return winner;
}

if (typeof module !== 'undefined') {
  module.exports = {
    Weapon,
    Arm,
    Bow,
    Sword,
    Knife,
    Staff,
    LongBow,
    Axe,
    StormStaff,
    Player,
    Warrior,
    Archer,
    Mage,
    Dwarf,
    Crossbowman,
    Demiurge,
    Battle,
    play
  };
}
