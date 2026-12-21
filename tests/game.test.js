const {
  Weapon, Arm, Bow, Sword, Knife, Staff, LongBow, Axe, StormStaff,
  Player, Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge, Battle, play
} = require('../game');

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Оружие', () => {
  test.each([
    [Arm, 'Рука', 1, Infinity, 1],
    [Bow, 'Лук', 10, 200, 3],
    [Sword, 'Меч', 25, 500, 1],
    [Knife, 'Нож', 5, 300, 1],
    [Staff, 'Посох', 8, 300, 2],
    [LongBow, 'Длинный лук', 15, 200, 4],
    [Axe, 'Секира', 27, 800, 1],
    [StormStaff, 'Посох Бури', 10, 300, 3]
  ])('%p: характеристики', (WeaponType, name, attack, durability, range) => {
    const weapon = new WeaponType();
    expect(weapon).toBeInstanceOf(Weapon);
    expect(weapon.name).toBe(name);
    expect(weapon.attack).toBe(attack);
    expect(weapon.durability).toBe(durability);
    expect(weapon.initDurability).toBe(durability);
    expect(weapon.range).toBe(range);
  });

  test('Наследование улучшенного оружия', () => {
    expect(new LongBow()).toBeInstanceOf(Bow);
    expect(new Axe()).toBeInstanceOf(Sword);
    expect(new StormStaff()).toBeInstanceOf(Staff);
  });

  test('Износ, граница 30% и поломка', () => {
    const weapon = new Weapon('Меч', 20, 10, 1);
    weapon.takeDamage(7);
    expect(weapon.getDamage()).toBe(20);
    weapon.takeDamage(1);
    expect(weapon.getDamage()).toBe(10);
    weapon.takeDamage(100);
    expect(weapon.durability).toBe(0);
    expect(weapon.isBroken()).toBe(true);
    expect(weapon.getDamage()).toBe(0);
  });

  test('Рука не изнашивается', () => {
    const arm = new Arm();
    arm.takeDamage(1000);
    expect(arm.durability).toBe(Infinity);
    expect(arm.getDamage()).toBe(1);
    expect(arm.isBroken()).toBe(false);
  });
});

describe('Персонажи', () => {
  test('Базовые значения игрока', () => {
    const player = new Player(10, 'Боец');
    expect(player).toMatchObject({
      life: 100,
      magic: 20,
      speed: 1,
      attack: 10,
      agility: 5,
      luck: 10,
      description: 'Игрок',
      position: 10,
      name: 'Боец'
    });
    expect(player.weapon).toBeInstanceOf(Arm);
  });

  test.each([
    [Warrior, 120, 20, 2, 10, 5, 10, 'Воин', Sword],
    [Archer, 80, 35, 1, 5, 10, 10, 'Лучник', Bow],
    [Mage, 70, 100, 1, 5, 8, 10, 'Маг', Staff],
    [Dwarf, 130, 20, 2, 15, 5, 20, 'Гном', Axe],
    [Crossbowman, 85, 35, 1, 8, 20, 15, 'Арбалетчик', LongBow],
    [Demiurge, 80, 120, 1, 6, 8, 12, 'Демиург', StormStaff]
  ])('%p: характеристики', (PlayerType, life, magic, speed, attack, agility, luck, description, WeaponType) => {
    const player = new PlayerType(0, 'Боец');
    expect(player).toBeInstanceOf(Player);
    expect(player).toMatchObject({ life, magic, speed, attack, agility, luck, description });
    expect(player.weapon).toBeInstanceOf(WeaponType);
  });

  test('Наследование улучшенных персонажей', () => {
    expect(new Dwarf(0, 'Гном')).toBeInstanceOf(Warrior);
    expect(new Crossbowman(0, 'Арбалетчик')).toBeInstanceOf(Archer);
    expect(new Demiurge(0, 'Демиург')).toBeInstanceOf(Mage);
  });

  test('Коэффициент удачи и обычный урон', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    const player = new Player(0, 'Игрок');
    expect(player.getLuck()).toBeCloseTo(0.6);
    expect(player.getDamage(1)).toBeCloseTo(6.6);
    expect(player.getDamage(2)).toBe(0);
    expect(player.getDamage(0)).toBeCloseTo(6.6);
  });

  test('Здоровье не может быть меньше нуля', () => {
    const player = new Player(0, 'Игрок');
    player.takeDamage(10);
    expect(player.life).toBe(90);
    expect(player.isDead()).toBe(false);
    player.takeDamage(150);
    expect(player.life).toBe(0);
    expect(player.isDead()).toBe(true);
  });

  test('Урон лучника растёт с расстоянием', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    const archer = new Archer(0, 'Лучник');
    expect(archer.getDamage(1)).toBeCloseTo(3);
    expect(archer.getDamage(3)).toBeCloseTo(9);
    expect(archer.getDamage(4)).toBe(0);
  });

  test('Воин расходует ману при малом здоровье и высокой удаче', () => {
    const warrior = new Warrior(0, 'Воин');
    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.9);
    warrior.takeDamage(70);
    warrior.takeDamage(5);
    expect(warrior.life).toBe(50);
    expect(warrior.magic).toBe(15);
    warrior.takeDamage(20);
    expect(warrior.magic).toBe(0);
    expect(warrior.life).toBe(45);
    warrior.takeDamage(5);
    expect(warrior.life).toBe(40);
  });

  test('Воин с низкой удачей теряет здоровье, а не ману', () => {
    const warrior = new Warrior(0, 'Воин');
    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.2);
    warrior.takeDamage(70);
    warrior.takeDamage(5);
    expect(warrior.life).toBe(45);
    expect(warrior.magic).toBe(20);
  });

  test('Маг уменьшает урон, пока маны больше половины', () => {
    const mage = new Mage(0, 'Маг');
    mage.takeDamage(20);
    expect(mage.life).toBe(60);
    expect(mage.magic).toBe(88);
    mage.magic = 50;
    mage.takeDamage(20);
    expect(mage.life).toBe(40);
    expect(mage.magic).toBe(50);
  });

  test('Гном уменьшает каждый шестой полученный удар при удаче', () => {
    const dwarf = new Dwarf(0, 'Гном');
    jest.spyOn(dwarf, 'getLuck').mockReturnValue(0.6);
    for (let i = 0; i < 6; i++) {
      dwarf.takeDamage(10);
    }
    expect(dwarf.life).toBe(75);
    expect(dwarf.hitCount).toBe(6);
  });

  test('Демиург усиливает урон только при наличии маны и удаче', () => {
    const demiurge = new Demiurge(0, 'Демиург');
    const luck = jest.spyOn(demiurge, 'getLuck').mockReturnValue(0.8);
    expect(demiurge.getDamage(1)).toBeCloseTo(19.2);
    demiurge.magic = 0;
    expect(demiurge.getDamage(1)).toBeCloseTo(12.8);
    demiurge.magic = 120;
    luck.mockReturnValue(0.5);
    expect(demiurge.getDamage(1)).toBeCloseTo(8);
  });
});

describe('Поединки', () => {
  test('Перемещение ограничено скоростью', () => {
    const warrior = new Warrior(6, 'Воин');
    warrior.moveLeft(5);
    expect(warrior.position).toBe(4);
    warrior.moveRight(2);
    expect(warrior.position).toBe(6);
    warrior.move(1);
    expect(warrior.position).toBe(7);
    warrior.move(-5);
    expect(warrior.position).toBe(5);
  });

  test('Вероятность блока и уклонения', () => {
    const player = new Warrior(0, 'Воин');
    const luck = jest.spyOn(player, 'getLuck').mockReturnValue(0.95);
    expect(player.isAttackBlocked()).toBe(true);
    expect(player.dodged()).toBe(true);
    luck.mockReturnValue(0.1);
    expect(player.isAttackBlocked()).toBe(false);
    expect(player.dodged()).toBe(false);
  });

  test('Блок повреждает оружие, уклонение отменяет урон', () => {
    const player = new Warrior(0, 'Воин');
    const blocked = jest.spyOn(player, 'isAttackBlocked').mockReturnValue(true);
    const dodged = jest.spyOn(player, 'dodged').mockReturnValue(false);
    player.takeAttack(20);
    expect(player.weapon.durability).toBe(480);
    expect(player.life).toBe(120);
    expect(dodged).not.toHaveBeenCalled();

    blocked.mockReturnValue(false);
    dodged.mockReturnValue(true);
    player.takeAttack(20);
    expect(player.life).toBe(120);

    dodged.mockReturnValue(false);
    player.takeAttack(30);
    expect(player.life).toBe(90);
    player.takeAttack(1000);
    expect(player.isDead()).toBe(true);
  });

  test('Оружие заменяется ножом, затем рукой', () => {
    const player = new Dwarf(0, 'Гном');
    player.checkWeapon();
    expect(player.weapon).toBeInstanceOf(Axe);

    player.weapon.takeDamage(800);
    player.checkWeapon();
    expect(player.weapon).toBeInstanceOf(Knife);

    player.weapon.takeDamage(300);
    player.checkWeapon();
    expect(player.weapon).toBeInstanceOf(Arm);
  });

  test('Атака вне дальности не засчитывается', () => {
    const player = new Warrior(0, 'Воин');
    const enemy = new Archer(2, 'Лучник');
    expect(player.tryAttack(enemy)).toBe(false);
    expect(enemy.life).toBe(80);
    expect(player.weapon.durability).toBe(500);
  });

  test('Атака тратит прочность и наносит урон', () => {
    const player = new Warrior(0, 'Воин');
    const enemy = new Archer(1, 'Лучник');
    jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
    jest.spyOn(enemy, 'getLuck').mockReturnValue(0.1);
    expect(player.tryAttack(enemy)).toBe(true);
    expect(player.weapon.durability).toBe(495);
    expect(enemy.life).toBeCloseTo(62.5);
  });

  test('Совпадение позиций: двойной урон и отбрасывание', () => {
    const player = new Warrior(0, 'Воин');
    const enemy = new Archer(0, 'Лучник');
    jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
    jest.spyOn(enemy, 'getLuck').mockReturnValue(0.1);
    player.tryAttack(enemy);
    expect(enemy.position).toBe(1);
    expect(enemy.life).toBeCloseTo(45);
  });

  test('Выбирается живой противник с минимальным здоровьем', () => {
    const player = new Warrior(0, 'Воин');
    const enemy = new Archer(1, 'Лучник');
    const weakEnemy = new Mage(2, 'Маг');
    const dead = new Player(3, 'Выбывший');
    dead.takeDamage(100);
    expect(player.chooseEnemy([player, enemy, weakEnemy, dead])).toBe(weakEnemy);
    expect(player.chooseEnemy([player, dead])).toBeNull();
  });

  test('Движение к противнику слева и остановка на дальности оружия', () => {
    const player = new Archer(6, 'Лучник');
    const enemy = new Warrior(0, 'Воин');
    player.moveToEnemy(enemy);
    expect(player.position).toBe(5);
    player.position = 3;
    player.moveToEnemy(enemy);
    expect(player.position).toBe(3);
  });

  test('Ход: выбор цели, движение, атака', () => {
    const player = new Warrior(0, 'Воин');
    const enemy = new Archer(3, 'Лучник');
    jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
    jest.spyOn(enemy, 'getLuck').mockReturnValue(0.1);
    player.turn([player, enemy]);
    expect(player.position).toBe(2);
    expect(enemy.life).toBeLessThan(80);
  });

  test('Пропуск выбывшего игрока и определение победителя', () => {
    const player = new Warrior(0, 'Воин');
    const dead = new Player(2, 'Выбывший');
    const enemy = new Archer(1, 'Лучник');
    dead.takeDamage(100);
    enemy.life = 1;
    jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
    jest.spyOn(enemy, 'getLuck').mockReturnValue(0.1);

    const battle = new Battle([dead, player, enemy]);
    expect(battle.step()).toBe(true);
    expect(battle.activePlayer).toBe(player);
    expect(battle.getWinner()).toBe(player);
    expect(battle.isFinished()).toBe(true);
    expect(battle.step()).toBe(false);
  });

  test('play возвращает победителя; пустой список даёт ничью', () => {
    const player = new Warrior(0, 'Воин');
    const enemy = new Archer(1, 'Лучник');
    enemy.life = 1;
    jest.spyOn(Math, 'random').mockReturnValue(0.4);
    expect(play([player, enemy])).toBe(player);
    expect(play([])).toBeNull();
  });

  test('При достижении предела ходов объявляется ничья', () => {
    const first = new Player(0, 'Первый');
    const second = new Player(1, 'Второй');
    const battle = new Battle([first, second], 1);
    jest.spyOn(Math, 'random').mockReturnValue(0.9);
    battle.step();
    expect(battle.isFinished()).toBe(true);
    expect(battle.getWinner()).toBeNull();
  });
});

describe('Дополнительные проверки', () => {
  test('Нельзя атаковать себя или выбывшего персонажа', () => {
    const player = new Warrior(0, 'Воин');
    const enemy = new Mage(1, 'Маг');
    enemy.life = 0;
    expect(player.tryAttack(player)).toBe(false);
    expect(player.tryAttack(enemy)).toBe(false);
    enemy.turn([player, enemy]);
    expect(player.life).toBe(120);
  });

  test('Маг расходует ману при получении атаки', () => {
    const mage = new Mage(0, 'Маг');
    jest.spyOn(mage, 'getLuck').mockReturnValue(0.1);
    mage.takeAttack(20);
    expect(mage.magic).toBe(88);
    expect(mage.life).toBe(60);
  });
});
