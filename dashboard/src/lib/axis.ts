import { nice, ticks } from 'd3'

/** Round axis steps such as 0, 50, 100. Recharts picks steps such as 70, 140, 210. */
export function axisFor(values: (number | null | undefined)[], fromZero = true, steps = 4) {
  const numbers = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
  // Missing values alone still need the same finite fallback as a zero-only axis.
  const baseline = fromZero || numbers.length === 0 ? [0] : []
  const low = Math.min(...numbers, ...baseline), high = Math.max(...numbers, ...baseline)
  const [start, end] = low === high ? [Math.min(low, 0), Math.max(high, 1)] : nice(low, high, steps)
  return { domain: [start, end] as [number, number], ticks: ticks(start, end, steps) }
}

/** Every tenth, fifth or second year, depending on how many there are. */
export function yearTicks(first: number, last: number) {
  const span = last - first
  const step = span > 30 ? 10 : span > 12 ? 5 : span > 6 ? 2 : 1
  return Array.from({ length: span + 1 }, (_, i) => first + i).filter(y => y % step === 0)
}
