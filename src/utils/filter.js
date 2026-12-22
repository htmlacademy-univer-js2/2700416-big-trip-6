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
      (point) => new Date(point.date_from).getTime() > now
    );
  },

  [FilterType.PRESENT]: (points) => {
    const now = Date.now();

    return points.filter(
      (point) => new Date(point.date_from).getTime() <= now
        && new Date(point.date_to).getTime() >= now
    );
  },

  [FilterType.PAST]: (points) => {
    const now = Date.now();

    return points.filter(
      (point) => new Date(point.date_to).getTime() < now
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
