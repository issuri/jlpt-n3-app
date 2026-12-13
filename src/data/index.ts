import type { Day, Word } from './types'
import { day1 } from './day1'
import { day2 } from './day2'
import { day3 } from './day3'
import { day4 } from './day4'
import { day5 } from './day5'
import { day6 } from './day6'
import { day7 } from './day7'
import { day8 } from './day8'
import { day9 } from './day9'
import { day10 } from './day10'
import { day11 } from './day11'
import { day12 } from './day12'
import { day13 } from './day13'
import { day14 } from './day14'
import { day15 } from './day15'
import { day16 } from './day16'
import { day17 } from './day17'
import { day18 } from './day18'
import { day19 } from './day19'
import { day20 } from './day20'
import { day21 } from './day21'
import { day22 } from './day22'
import { day23 } from './day23'
import { day24 } from './day24'
import { day25 } from './day25'
import { day26 } from './day26'
import { day27 } from './day27'
import { day28 } from './day28'
import { day29 } from './day29'
import { day30 } from './day30'
import { day31 } from './day31'
import { day32 } from './day32'
import { day33 } from './day33'
import { day34 } from './day34'
import { day35 } from './day35'
import { day36 } from './day36'
import { day37 } from './day37'
import { day38 } from './day38'
import { day39 } from './day39'
import { day40 } from './day40'

/** 전체 코스 길이 (40일 × 50단어 = 2,000단어) */
export const COURSE_DAYS = 40

/**
 * 새 회차를 추가하려면:
 * 1) src/data/day11.ts 를 다른 파일과 같은 형식으로 만들고 (id 501~550)
 * 2) 아래 DAYS 배열에 추가한 뒤
 * 3) `npm run check:data` 로 중복·표기 오류를 검사하세요.
 */
export const DAYS: Day[] = [
  day1, day2, day3, day4, day5, day6, day7, day8, day9, day10, day11, day12, day13, day14, day15, day16, day17, day18, day19, day20, day21, day22, day23, day24, day25, day26, day27, day28, day29, day30, day31, day32, day33, day34, day35, day36, day37, day38, day39, day40,
]

export const ALL_WORDS: Word[] = DAYS.flatMap((d) => d.words)

const byId = new Map(ALL_WORDS.map((w) => [w.id, w]))
export const getWord = (id: number) => byId.get(id)

const dayById = new Map(DAYS.flatMap((d) => d.words.map((w) => [w.id, d] as const)))
export const dayOf = (id: number) => dayById.get(id) ?? DAYS[0]
export const dayOfWord = (id: number) => dayOf(id).day

export type { Day, Word, PosGroup } from './types'
