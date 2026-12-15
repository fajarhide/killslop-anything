const types = {
  // base64
  base64: decode,
  // L to l
  L: lower,
};
// sort by path length
issues.sort((a, b) => a.path.length - b.path.length);
const grammar = {
  // Status Code
  'status-code': { pattern: /\d{3}/ },
  // The ticks
  ticks: [],
};
