const FilterType = {
  EVERYTHING: 'everything',
  FUTURE: 'future',
  PRESENT: 'present',
  PAST: 'past',
};

const filter = {
  [FilterType.EVERYTHING]: (points) => points,

  [FilterType.FUTURE]: (points) => {
    const now = Date.now();

    return points.filter(
      (point) => new Date(point.dateFrom).getTime() > now
    );
  },

  [FilterType.PRESENT]: (points) => {
    const now = Date.now();

    return points.filter(
      (point) => new Date(point.dateFrom).getTime() <= now
        && new Date(point.dateTo).getTime() >= now
    );
  },

  [FilterType.PAST]: (points) => {
    const now = Date.now();

    return points.filter(
      (point) => new Date(point.dateTo).getTime() < now
    );
  },
};

function generateFilters(points) {
  return Object.values(FilterType).map((type) => ({
    type,
    count: filter[type](points).length,
  }));
}

export {FilterType, filter, generateFilters};
