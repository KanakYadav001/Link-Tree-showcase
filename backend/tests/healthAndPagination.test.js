const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

function pagination(query = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(query.limit, 10) || 25),
  );
  return { page, limit, skip: (page - 1) * limit };
}

describe('Health and Pagination Helpers', () => {
  it('correctly calculates pagination defaults and boundary clamps', () => {
    // Defaults
    const defaults = pagination({});
    assert.equal(defaults.page, 1);
    assert.equal(defaults.limit, 25);
    assert.equal(defaults.skip, 0);

    // Page 3, limit 10
    const page3 = pagination({ page: 3, limit: 10 });
    assert.equal(page3.page, 3);
    assert.equal(page3.limit, 10);
    assert.equal(page3.skip, 20);

    // Negative / malformed inputs clamp to positive
    const negative = pagination({ page: -5, limit: -10 });
    assert.equal(negative.page, 1);
    assert.equal(negative.limit, 1);
    assert.equal(negative.skip, 0);

    // Upper limit cap at 100
    const highLimit = pagination({ page: 1, limit: 500 });
    assert.equal(highLimit.limit, 100);
  });
});
