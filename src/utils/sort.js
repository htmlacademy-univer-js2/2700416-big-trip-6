import dayjs from 'dayjs';

const SortType = {
  DAY: 'sort-day',
  EVENT: 'sort-event',
  TIME: 'sort-time',
  PRICE: 'sort-price',
  OFFER: 'sort-offer'
};

function sortByDay(first, second) {
  return dayjs(first.dateFrom).diff(dayjs(second.dateFrom));
}

function getPointDuration(point) {
  return dayjs(point.dateTo).diff(dayjs(point.dateFrom));
}

function sortByTime(first, second) {
  return getPointDuration(second) - getPointDuration(first);
}

function sortByPrice(first, second) {
  return second.basePrice - first.basePrice;
}

export {
  SortType,
  sortByDay,
  sortByTime,
  sortByPrice
};
