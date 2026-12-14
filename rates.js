// Стоимость в рублях. Доплата за гостя берётся один раз за сеанс или день.
const rates = {
  standard: {base: 3000, guest: 500, capacity: 4},
  comfort: {base: 6000, guest: 1000, capacity: 6},
  hour: 1000,
  water: {none: 0, cold: 2000, hot: 5000, herbs: 6000},
  small: {base: 6000, guest: 500},
  large: {base: 12000, guest: 500},
  open: {base: 3000, guest: 500},
  kitchen: {base: 19000, guest: 1000}
};

function quote(bath, people, hours, water) {
  const rate = rates[bath];
  if (!rate?.capacity || !Number.isInteger(people) || people < 1 || people > rate.capacity ||
      !Number.isInteger(hours) || hours < 2 || hours > 12 || !Object.hasOwn(rates.water, water)) {
    throw new RangeError('Проверьте параметры аренды');
  }
  const guests = Math.max(0, people - 2) * rate.guest;
  const extension = (hours - 2) * rates.hour;
  const total = rate.base + guests + extension + rates.water[water];
  return {base: rate.base, guests, extension, waterCost: rates.water[water], total, share: total / people};
}
