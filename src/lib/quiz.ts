import { ALL_WORDS, dayOf, getWord, type Word } from '../data'

export type QType = 'reading' | 'meaning' | 'context'

export const QTYPE_LABEL: Record<QType, string> = {
  reading: '한자 읽기',
  meaning: '단어 뜻',
  context: '문맥 빈칸',
}

export const QTYPE_PROMPT: Record<QType, string> = {
  reading: '이 단어의 읽는 법으로 알맞은 것을 고르세요.',
  meaning: '이 단어의 뜻으로 알맞은 것을 고르세요.',
  context: '빈칸에 들어갈 가장 자연스러운 단어를 고르세요.',
}

export interface Option {
  /** 화면 표시용 텍스트. jp=true 면 루비 표기(`{漢字|よみ}`) 포함 가능 */
  text: string
  jp: boolean
}

export interface Question {
  word: Word
  type: QType
  options: Option[]
  answer: number
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** '(꽃이) 지다, 흩어지다' → ['지다', '흩어지다'] */
export const meaningParts = (m: string) =>
  m.replace(/\(.*?\)/g, '').split(/[,·/]/).map((x) => x.trim()).filter(Boolean)

const canReading = (w: Word) => !!w.readingDistractors

/**
 * 오답 후보 순서: 같은 회차·같은 품사 → 다른 회차·같은 품사 → 다른 품사.
 * 같은 회차를 먼저 쓰는 이유: contextExclude 로 "빈칸에 넣어도 말이 되는 단어"를
 * 회차 안에서 관리하고, 비슷한 뜻의 단어가 한 회차 안에서는 겹치지 않게 구성했기 때문.
 */
function pickDistractorWords(w: Word, exclude: number[] = []): Word[] {
  const banned = new Set([w.id, ...exclude])
  const ok = (x: Word) => !banned.has(x.id)
  const dayWords = dayOf(w.id).words
  const sameDay = new Set(dayWords.map((x) => x.id))
  const tier1 = shuffle(dayWords.filter((x) => ok(x) && x.posGroup === w.posGroup))
  const tier2 = shuffle(ALL_WORDS.filter((x) => ok(x) && x.posGroup === w.posGroup && !sameDay.has(x.id)))
  const tier3 = shuffle(ALL_WORDS.filter((x) => ok(x) && x.posGroup !== w.posGroup))
  return [...tier1, ...tier2, ...tier3]
}

function withAnswer(correct: Option, wrong: Option[]): Pick<Question, 'options' | 'answer'> {
  const options = shuffle([correct, ...wrong.slice(0, 3)])
  return { options, answer: options.indexOf(correct) }
}

export interface QuizOptions {
  /** 히라가나만 보기: 한자 읽기 문제를 빼고, 읽기가 같아 구별이 안 되는 보기를 걸러요 */
  kana?: boolean
}

export function buildQuestion(w: Word, type: QType, opts: QuizOptions = {}): Question {
  if (opts.kana && type === 'reading') type = 'meaning'
  if (type === 'reading' && w.readingDistractors) {
    const correct = { text: w.reading, jp: true }
    return { word: w, type, ...withAnswer(correct, w.readingDistractors.map((t) => ({ text: t, jp: true }))) }
  }
  if (type === 'context') {
    const correct = { text: w.ruby, jp: true }
    const fixed = (w.contextDistractors ?? []).map(getWord).filter((x): x is Word => !!x)
    const wrong = (fixed.length === 3 ? fixed : pickDistractorWords(w, w.contextExclude))
      .filter((x) => x.word !== w.word)
      // 히라가나만 보기에서는 읽기가 같은 보기가 똑같아 보이므로 하나만 남겨요
      .filter((x, i, arr) => !opts.kana || (x.reading !== w.reading && arr.findIndex((y) => y.reading === x.reading) === i))
      .map((x) => ({ text: x.ruby, jp: true }))
    return { word: w, type, ...withAnswer(correct, wrong) }
  }
  // meaning (기본값)
  const correct = { text: w.meaning, jp: false }
  // 뜻 조각(쉼표로 나뉜 말)이 하나라도 겹치면 정답이 두 개처럼 보이므로 오답에서 뺍니다.
  const used = new Set(meaningParts(w.meaning))
  const wrong: Option[] = []
  for (const x of pickDistractorWords(w)) {
    // 히라가나만 보기에서는 읽기가 같은 단어(止まる/泊まる 등)의 뜻도 정답처럼 보이므로 빼요
    if (opts.kana && x.reading === w.reading) continue
    const parts = meaningParts(x.meaning)
    if (parts.some((p) => used.has(p))) continue
    parts.forEach((p) => used.add(p))
    wrong.push({ text: x.meaning, jp: false })
    if (wrong.length === 3) break
  }
  return { word: w, type: 'meaning', ...withAnswer(correct, wrong) }
}

/** 세 유형이 고르게 섞이도록 단어마다 유형을 배정해 문제를 만듭니다. */
export function buildQuiz(words: Word[], count: number, opts: QuizOptions = {}): Question[] {
  const picked = shuffle(words).slice(0, count)
  const tally: Record<QType, number> = { reading: 0, meaning: 0, context: 0 }
  // 읽기 문제가 안 되는 단어(가나·카타카나)를 먼저 배정해야 전체 균형이 맞습니다.
  const order = [...picked].sort((a, b) => Number(canReading(a)) - Number(canReading(b)))
  const typeOf = new Map<number, QType>()
  for (const w of order) {
    const allowed: QType[] = canReading(w) && !opts.kana ? ['reading', 'meaning', 'context'] : ['meaning', 'context']
    const min = Math.min(...allowed.map((t) => tally[t]))
    const candidates = allowed.filter((t) => tally[t] === min)
    const t = candidates[Math.floor(Math.random() * candidates.length)]
    tally[t]++
    typeOf.set(w.id, t)
  }
  return picked.map((w) => buildQuestion(w, typeOf.get(w.id)!, opts))
}

/** 같은 유형으로 보기만 다시 섞어 재출제 */
export const rebuild = (qs: Question[], opts: QuizOptions = {}) =>
  shuffle(qs).map((q) => buildQuestion(q.word, q.type, opts))
