/** 품사 그룹: 보기(오답) 후보를 같은 품사끼리 고르는 데 사용합니다. */
export type PosGroup = 'noun' | 'verb' | 'i-adj' | 'na-adj' | 'adverb' | 'katakana'

/**
 * 단어 한 개의 데이터.
 *
 * 후리가나 표기법: `{漢字|かんじ}` 형태로 쓰면 루비(후리가나)로 렌더링됩니다.
 * 예문 속 대상 단어는 `[[ ]]`로 감싸며, 문맥 문제에서 이 부분이 빈칸(＿＿＿)이 됩니다.
 * 문맥 문제의 보기가 사전형으로 나오므로 예문 속 대상 단어도 사전형으로 써 주세요.
 */
export interface Word {
  /** 전체 회차를 통틀어 고유한 번호 (Day 1 = 1~50, Day 2 = 51~100 ...) */
  id: number
  /** 표기 (예: 経験, ずっと, アルバイト) */
  word: string
  /** 후리가나 표기 (예: {経験|けいけん}). 한자가 없으면 word와 같게 */
  ruby: string
  /** 히라가나 읽기 */
  reading: string
  /** 한국어 뜻 */
  meaning: string
  /** 품사 표시 (예: 동사 · 타동사) */
  pos: string
  posGroup: PosGroup
  /** 핵심 뉘앙스·구분 팁 */
  tip: string
  /** 예문 (후리가나·대상 표기 포함) */
  example: string
  /** 예문 한국어 해석 */
  exampleKo: string
  /** 읽기 문제용 헷갈리는 오답 읽기 3개. 한자가 없는 단어는 생략 → 읽기 문제 제외 */
  readingDistractors?: [string, string, string]
  /** 문맥 문제에서 빈칸에 들어가도 말이 되는 단어 id (오답 보기에서 제외) */
  contextExclude?: number[]
  /**
   * 문맥 문제 오답 보기를 직접 지정 (다른 회차 단어도 가능).
   * 같은 회차·같은 품사 후보가 3개 미만일 때 엉뚱하게 정답이 되는 보기를 막기 위해 씁니다.
   */
  contextDistractors?: [number, number, number]
}

export interface Day {
  day: number
  title: string
  words: Word[]
}
