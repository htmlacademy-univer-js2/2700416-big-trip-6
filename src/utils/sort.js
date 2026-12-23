const SortType = {
  DAY: 'sort-day',
  EVENT: 'sort-event',
  TIME: 'sort-time',
  PRICE: 'sort-price',
  OFFER: 'sort-offer'
};

function sortByDay(first, second) {
  return new Date(first.date_from) - new Date(second.date_from);
}

function getPointDuration(point) {
  return new Date(point.date_to) - new Date(point.date_from);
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
