import type { Day, Word } from './types'
import { day1 } from './day1'

/**
 * 새 회차를 추가하려면:
 * 1) src/data/day2.ts 를 day1.ts 와 같은 형식으로 만들고 (id 51~100)
 * 2) 아래 DAYS 배열에 추가하세요.
 */
export const DAYS: Day[] = [day1]

export const ALL_WORDS: Word[] = DAYS.flatMap((d) => d.words)

const byId = new Map(ALL_WORDS.map((w) => [w.id, w]))
export const getWord = (id: number) => byId.get(id)

export const dayOfWord = (id: number) => DAYS.find((d) => d.words.some((w) => w.id === id))?.day ?? 1

export type { Day, Word, PosGroup } from './types'
