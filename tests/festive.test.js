// Festive lights date rule and geometry. Run: TZ=UTC node --test tests/
// (any zone works: the dates below are built in local time, as the page does.)
const test = require('node:test')
const assert = require('node:assert/strict')
const { isFestive, festiveEnd, garland, COLORS } = require('../static/festive.js')

test('on tonight (Christmas Eve 2026) and through New Year’s Day', () => {
  assert.equal(isFestive(new Date(2026, 11, 24, 22, 0)), true)
  assert.equal(isFestive(new Date(2026, 11, 31, 23, 59)), true)
  assert.equal(isFestive(new Date(2027, 0, 1, 12, 0)), true)
})

test('off at local midnight between 1 and 2 January 2027', () => {
  assert.equal(isFestive(new Date(2027, 0, 1, 23, 59, 59, 999)), true)
  assert.equal(isFestive(new Date(2027, 0, 2, 0, 0, 0, 0)), false)
  assert.equal(festiveEnd().getTime(), new Date(2027, 0, 2).getTime())
})

test('stays off afterwards and before 1 December 2026', () => {
  assert.equal(isFestive(new Date(2027, 0, 15)), false)
  assert.equal(isFestive(new Date(2027, 11, 24)), false)
  assert.equal(isFestive(new Date(2026, 10, 30, 23, 59, 59, 999)), false)
  assert.equal(isFestive(new Date(2026, 11, 1)), true)
})

test('garland: bulbs on the wire, at the right height, neighbours in different colours', () => {
  const { path, bulbs, hooks } = garland(300, 3, 3, 10)
  assert.equal(bulbs.length, 9)
  assert.deepEqual(hooks, [0, 100, 200, 300])
  assert.equal((path.match(/Q/g) || []).length, 3)
  assert.deepEqual([bulbs[1].x, bulbs[1].y, bulbs[1].angle], [50, 11, 0])
  assert.deepEqual([bulbs[0].x, bulbs[0].y], [25, 8.5])
  bulbs.forEach((b, i) => {
    assert.ok(COLORS.includes(b.color))
    if (i) assert.notEqual(b.color, bulbs[i - 1].color)
  })
})
