'use strict';

const readline = require('node:readline');

function ticketPrice(category) {
  switch (category) {
    case 1: return 300;
    case 2: return 500;
    case 3: return 900;
    default: return 0;
  }
}

function maxTickets(budget, price) {
  if (!Number.isSafeInteger(price) || price <= 0
      || (typeof budget !== 'bigint' && !Number.isFinite(budget))) {
    return 0;
  }

  const useBigInt = typeof budget === 'bigint' || budget > Number.MAX_SAFE_INTEGER;
  const ticket = useBigInt ? BigInt(price) : price;
  const one = useBigInt ? 1n : 1;
  let remaining = useBigInt ? BigInt(budget) : budget;
  let count = useBigInt ? 0n : 0;

  while (remaining >= ticket) {
    // Удваиваем пачку, пока она помещается в оставшийся бюджет.
    let cost = ticket;
    let tickets = one;
    while (cost + cost <= remaining) {
      cost += cost;
      tickets += tickets;
    }
    remaining -= cost;
    count += tickets;
  }
  return count;
}

function parseBudget(input) {
  const value = Number(input);
  if (!Number.isSafeInteger(value) && /^[+-]?\d+$/.test(input.trim())) {
    return BigInt(input);
  }
  return value;
}

function printTicketResult(category, budget) {
  const price = ticketPrice(category);
  if (price === 0) {
    console.log('неизвестная категория');
    return;
  }

  const count = maxTickets(budget, price);
  console.log(`Категория ${category}, билет ${price} руб., бюджет ${budget} руб.: можно купить ${count} шт.`);
}

function deliveryPrice(distance, total) {
  if (total >= 3000 || distance <= 3) {
    return 0;
  }
  if (distance <= 10) {
    return 200;
  }
  return 200 + (distance - 10) * 25;
}

function printDelivery(distance, total) {
  const price = deliveryPrice(distance, total);
  console.log(`Расстояние ${distance} км, заказ ${total} руб.: доставка ${price} руб.`);
}

function printSteps(height) {
  let built = 0;

  for (let step = 1; step <= height; step++) {
    if (step === 4) {
      continue;
    }
    if (step > 10) {
      console.log('Дальше лестница не построена');
      break;
    }
    console.log(`Ступень ${step}`);
    built++;
  }

  console.log(`Всего построено: ${built}`);
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: Boolean(process.stdin.isTTY && process.stdout.isTTY),
    crlfDelay: Infinity,
  });
  // Один итератор сохраняет ответы, даже если весь ввод подан сразу.
  const lines = rl[Symbol.asyncIterator]();

  async function readNumber(prompt, parse = Number) {
    process.stdout.write(prompt);
    const { value, done } = await lines.next();
    return done ? undefined : parse(value);
  }

  try {
    console.log('Выберите задачу:');
    console.log('1 — билетная касса');
    console.log('2 — доставка заказа');
    console.log('3 — лестница');

    const choice = await readNumber('Ваш выбор: ');
    switch (choice) {
      case 1: {
        const category = await readNumber('Категория билета: ');
        if (category === undefined) return;
        const budget = await readNumber('Бюджет: ', parseBudget);
        if (budget !== undefined) printTicketResult(category, budget);
        break;
      }
      case 2: {
        const distance = await readNumber('Расстояние: ');
        if (distance === undefined) return;
        const total = await readNumber('Сумма заказа: ');
        if (total !== undefined) printDelivery(distance, total);
        break;
      }
      case 3: {
        const height = await readNumber('Высота лестницы: ');
        if (height !== undefined) printSteps(height);
        break;
      }
      default:
        if (choice !== undefined) console.log('такой задачи нет');
    }
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  main();
}

module.exports = { ticketPrice, maxTickets, deliveryPrice };
