import { expect, test } from 'vitest'
import { axisFor, yearTicks } from './axis'

test('axisFor rounds the range and includes zero by default', () => {
  expect(axisFor([12, 47])).toEqual({ domain: [0, 50], ticks: [0, 10, 20, 30, 40, 50] })
  expect(axisFor([12, 47], true)).toEqual({ domain: [0, 50], ticks: [0, 10, 20, 30, 40, 50] })
  expect(axisFor([12, 47], false)).toEqual({ domain: [10, 50], ticks: [10, 20, 30, 40, 50] })
})

test('axisFor covers negative and mixed-sign values', () => {
  expect(axisFor([-23, -7], true)).toEqual({ domain: [-25, 0], ticks: [-25, -20, -15, -10, -5, 0] })
  expect(axisFor([-23, -7], false)).toEqual({ domain: [-25, -5], ticks: [-25, -20, -15, -10, -5] })
  for (const fromZero of [true, false]) {
    expect(axisFor([-23, 13], fromZero)).toEqual({ domain: [-30, 20], ticks: [-30, -20, -10, 0, 10, 20] })
  }
})

test('axisFor rounds fractional values and respects the requested step count', () => {
  expect(axisFor([0.12, 0.47], true)).toEqual({ domain: [0, 0.5], ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5] })
  expect(axisFor([0.12, 0.47], false)).toEqual({ domain: [0.1, 0.5], ticks: [0.1, 0.2, 0.3, 0.4, 0.5] })
  expect(axisFor([12, 47], true, 2)).toEqual({ domain: [0, 60], ticks: [0, 20, 40, 60] })
})

const unitAxis = { domain: [0, 1], ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] }

test.each([true, false])('axisFor has a nondegenerate domain for repeated values (fromZero=%s)', fromZero => {
  expect(axisFor([8, 8], fromZero)).toEqual({ domain: [0, 8], ticks: [0, 2, 4, 6, 8] })
  expect(axisFor([0, 0], fromZero)).toEqual(unitAxis)
  const negative = axisFor([-8, -8], fromZero)
  expect(negative).toEqual({ domain: fromZero ? [-8, 0] : [-8, 1], ticks: [-8, -6, -4, -2, 0] })
})

test.each([true, false])('axisFor ignores missing and nonfinite values (fromZero=%s)', fromZero => {
  expect(axisFor([null, 12, NaN, undefined, 47, Infinity, -Infinity], fromZero)).toEqual(axisFor([12, 47], fromZero))
})

test.each([true, false])('axisFor supplies a finite fallback for empty input (fromZero=%s)', fromZero => {
  expect(axisFor([], fromZero)).toEqual(unitAxis)
  expect(axisFor([], fromZero, 2)).toEqual({ domain: [0, 1], ticks: [0, 0.5, 1] })
})

test.each([true, false])('axisFor supplies the same fallback with all values missing (fromZero=%s)', fromZero => {
  expect(axisFor([null, undefined], fromZero)).toEqual(unitAxis)
})

test.each([true, false])('axisFor supplies the same fallback with all values nonfinite (fromZero=%s)', fromZero => {
  expect(axisFor([NaN, Infinity, -Infinity], fromZero)).toEqual(unitAxis)
})

test.each([
  [2007, [2001, 2002, 2003, 2004, 2005, 2006, 2007]], // span 6: each year
  [2008, [2002, 2004, 2006, 2008]], // span 7: every second year
  [2013, [2002, 2004, 2006, 2008, 2010, 2012]], // span 12: every second year
  [2014, [2005, 2010]], // span 13: every fifth year
  [2031, [2005, 2010, 2015, 2020, 2025, 2030]], // span 30: every fifth year
  [2032, [2010, 2020, 2030]], // span 31: every tenth year
] as const)('yearTicks uses absolute year multiples through %i', (last, expected) => {
  expect(yearTicks(2001, last)).toEqual(expected)
})

test('yearTicks includes a single year', () => {
  expect(yearTicks(2023, 2023)).toEqual([2023])
})
