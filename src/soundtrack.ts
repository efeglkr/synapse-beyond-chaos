import {last} from './film'

// The edit starts at 5:25 in the supplied recording. The eye arrives at 5:57,
// holds through the quiet passage, and moves again as the music swells at 6:02.25.
const cues = [
  [0, 0], [1, 8], [2, 16], [3, 24], [4, 32],
  [4, 37.25], [5, 41.75], [6, 47.75], [last, 54.5],
] as const

export function soundtrackTime(position: number) {
  for (let i = 1; i < cues.length; i++) {
    const [from, start] = cues[i - 1]
    const [to, end] = cues[i]
    if (position <= to && from !== to) {
      return start + (end - start) * Math.max(0, position - from) / (to - from)
    }
  }
  return cues[cues.length - 1][1]
}

export function soundtrackFrame(time: number) {
  for (let i = 1; i < cues.length; i++) {
    const [from, start] = cues[i - 1]
    const [to, end] = cues[i]
    if (time < end) {
      const speed = (to - from) / (end - start)
      return {position: from + Math.max(0, time - start) * speed, reelRate: 6 * speed}
    }
  }
  return {position: last, reelRate: 1}
}
