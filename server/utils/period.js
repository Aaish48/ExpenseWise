// Reads ?month=&year= from the query string; defaults to the current month.
const resolvePeriod = (query) => {
  const now = new Date();
  return {
    month: query.month ? parseInt(query.month, 10) : now.getUTCMonth() + 1,
    year: query.year ? parseInt(query.year, 10) : now.getUTCFullYear(),
  };
};

// Start (inclusive) and end (exclusive) of a month, in UTC.
const monthRange = (month, year) => ({
  start: new Date(Date.UTC(year, month - 1, 1)),
  end: new Date(Date.UTC(year, month, 1)),
});

const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

module.exports = { resolvePeriod, monthRange, round };
