'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { join } = require('node:path');
const { test } = require('node:test');
const { ticketPrice, maxTickets, deliveryPrice } = require('../homework-1');

const menu = [
  'Выберите задачу:',
  '1 — билетная касса',
  '2 — доставка заказа',
  '3 — лестница',
  'Ваш выбор: ',
].join('\n');

function run(input) {
  const script = join(__dirname, '..', 'homework-1.js');
  const result = spawnSync(process.execPath, [script], {
    input,
    encoding: 'utf8',
    timeout: 3000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  return result.stdout;
}

test('цены трёх категорий; неизвестная категория даёт 0', () => {
  assert.deepEqual([1, 2, 3, 9].map(ticketPrice), [300, 500, 900, 0]);
});

test('число билетов при недостаточном, точном и неполностью расходуемом бюджете', () => {
  assert.equal(maxTickets(0, 500), 0);
  assert.equal(maxTickets(499, 500), 0);
  assert.equal(maxTickets(500, 500), 1);
  assert.equal(maxTickets(2300, 500), 4);
  assert.equal(maxTickets(2300, 0), 0);
});

test('доставка: границы расстояния и суммы заказа', () => {
  for (const [distance, total, price] of [
    [3, 2999, 0],
    [4, 2999, 200],
    [10, 2999, 200],
    [11, 2999, 225],
    [12, 2500, 250],
    [12, 3000, 0],
    [12, 3001, 0],
  ]) {
    assert.equal(deliveryPrice(distance, total), price, `${distance} км, ${total} руб.`);
  }
});

test('касса печатает чек и завершает программу', () => {
  assert.equal(
    run('1\n2\n2300\n3\n12\n'),
    menu + 'Категория билета: Бюджет: Категория 2, билет 500 руб., бюджет 2300 руб.: можно купить 4 шт.\n',
  );
});

test('касса быстро и точно считает билеты при бюджете больше безопасного целого', () => {
  const prompts = menu + 'Категория билета: Бюджет: ';
  assert.equal(
    run('1\n1\n100000000000000000000\n'),
    prompts + 'Категория 1, билет 300 руб., бюджет 100000000000000000000 руб.: можно купить 333333333333333333 шт.\n',
  );
  assert.equal(
    run('1\n1\n30000000000000000299\n'),
    prompts + 'Категория 1, билет 300 руб., бюджет 30000000000000000299 руб.: можно купить 100000000000000000 шт.\n',
  );
});

test('для неизвестной категории нет чека', () => {
  assert.equal(run('1\n9\n2300\n'), menu + 'Категория билета: Бюджет: неизвестная категория\n');
});

test('доставка читает расстояние и сумму и печатает результат', () => {
  assert.equal(
    run('2\r\n12\r\n2500\r\n'),
    menu + 'Расстояние: Сумма заказа: Расстояние 12 км, заказ 2500 руб.: доставка 250 руб.\n',
  );
});

test('лестница пропускает четвёртую ступень', () => {
  assert.equal(
    run('3\n4\n'),
    menu + 'Высота лестницы: Ступень 1\nСтупень 2\nСтупень 3\nВсего построено: 3\n',
  );
});

const stepsToTen = 'Ступень 1\nСтупень 2\nСтупень 3\nСтупень 5\nСтупень 6\n'
  + 'Ступень 7\nСтупень 8\nСтупень 9\nСтупень 10\n';

test('при высоте 10 предупреждение не печатается', () => {
  assert.equal(run('3\n10\n'), menu + 'Высота лестницы: ' + stepsToTen + 'Всего построено: 9\n');
});

test('при высоте больше 10 лестница останавливается после десятой ступени', () => {
  assert.equal(
    run('3\n12\n'),
    menu + 'Высота лестницы: ' + stepsToTen + 'Дальше лестница не построена\nВсего построено: 9\n',
  );
});

test('неизвестный пункт отклоняется без дополнительных запросов', () => {
  assert.equal(run('9\n'), menu + 'такой задачи нет\n');
  assert.equal(run('другое\n'), menu + 'такой задачи нет\n');
});

test('при прерванном вводе программа завершается без выдуманного результата', () => {
  assert.equal(run(''), menu);
  assert.equal(run('1\n2\n'), menu + 'Категория билета: Бюджет: ');
});
