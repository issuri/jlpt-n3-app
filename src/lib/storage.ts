import { useCallback, useEffect, useState } from 'react'

export interface DayRecord {
  attempts: number
  /** 최고 정답률(%) */
  best: number
  last?: { correct: number; total: number; at: string }
  /** 50문제 전체 세트를 한 번 이상 끝까지 풀었는지 */
  completed: boolean
}

export interface WrongRecord {
  count: number
  lastAt: string
}

export interface Store {
  version: 1
  days: Record<number, DayRecord>
  wrong: Record<number, WrongRecord>
  settings: {
    count: 10 | 20 | 50
    day: number
    /** 히라가나만 보기: 한자 대신 읽기로 표시하고 한자 읽기 문제는 빼요 */
    kana: boolean
  }
}

const KEY = 'n3-daily50:v1'

export const emptyStore = (): Store => ({
  version: 1,
  days: {},
  wrong: {},
  settings: { count: 50, day: 1, kana: false },
})

export function isStore(x: unknown): x is Store {
  if (!x || typeof x !== 'object') return false
  const s = x as Store
  return s.version === 1 && typeof s.days === 'object' && typeof s.wrong === 'object' && typeof s.settings === 'object'
}

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyStore()
    const parsed = JSON.parse(raw)
    return isStore(parsed) ? { ...emptyStore(), ...parsed, settings: { ...emptyStore().settings, ...parsed.settings } } : emptyStore()
  } catch {
    return emptyStore()
  }
}

export function useStore() {
  const [store, setStore] = useState<Store>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(store))
    } catch {
      /* 저장 공간이 없거나 사파리 개인정보 보호 모드 */
    }
  }, [store])

  const update = useCallback((fn: (s: Store) => Store) => setStore((s) => fn(structuredClone(s))), [])
  return [store, update, setStore] as const
}

/** 50문제 세트를 끝까지 풀고 최고 정답률이 80% 이상이면 그 Day는 통과 */
export function isPassed(rec?: DayRecord): boolean {
  return !!rec?.completed && rec.best >= 80
}
