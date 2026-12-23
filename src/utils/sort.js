import dayjs from 'dayjs';

const SortType = {
  DAY: 'sort-day',
  EVENT: 'sort-event',
  TIME: 'sort-time',
  PRICE: 'sort-price',
  OFFER: 'sort-offer'
};

function sortByDay(first, second) {
  return dayjs(first.date_from).diff(dayjs(second.date_from));
}

function getPointDuration(point) {
  return dayjs(point.date_to).diff(dayjs(point.date_from));
}

function sortByTime(first, second) {
  return getPointDuration(second) - getPointDuration(first);
}

function sortByPrice(first, second) {
  return second.base_price - first.base_price;
}

export {
  SortType,
  sortByDay,
  sortByTime,
  sortByPrice
};
