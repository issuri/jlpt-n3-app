import { ALL_WORDS, type Word } from '../data'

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

const canReading = (w: Word) => !!w.readingDistractors

function pickDistractorWords(w: Word, exclude: number[] = []): Word[] {
  const banned = new Set([w.id, ...exclude])
  const same = shuffle(ALL_WORDS.filter((x) => x.posGroup === w.posGroup && !banned.has(x.id)))
  const rest = shuffle(ALL_WORDS.filter((x) => x.posGroup !== w.posGroup && !banned.has(x.id)))
  return [...same, ...rest]
}

function withAnswer(correct: Option, wrong: Option[]): Pick<Question, 'options' | 'answer'> {
  const options = shuffle([correct, ...wrong.slice(0, 3)])
  return { options, answer: options.indexOf(correct) }
}

export function buildQuestion(w: Word, type: QType): Question {
  if (type === 'reading' && w.readingDistractors) {
    const correct = { text: w.reading, jp: true }
    return { word: w, type, ...withAnswer(correct, w.readingDistractors.map((t) => ({ text: t, jp: true }))) }
  }
  if (type === 'context') {
    const correct = { text: w.ruby, jp: true }
    const wrong = pickDistractorWords(w, w.contextExclude)
      .filter((x) => x.word !== w.word)
      .map((x) => ({ text: x.ruby, jp: true }))
    return { word: w, type, ...withAnswer(correct, wrong) }
  }
  // meaning (기본값)
  const correct = { text: w.meaning, jp: false }
  const seen = new Set([w.meaning])
  const wrong: Option[] = []
  for (const x of pickDistractorWords(w)) {
    if (seen.has(x.meaning)) continue
    seen.add(x.meaning)
    wrong.push({ text: x.meaning, jp: false })
    if (wrong.length === 3) break
  }
  return { word: w, type: 'meaning', ...withAnswer(correct, wrong) }
}

/** 세 유형이 고르게 섞이도록 단어마다 유형을 배정해 문제를 만듭니다. */
export function buildQuiz(words: Word[], count: number): Question[] {
  const picked = shuffle(words).slice(0, count)
  const tally: Record<QType, number> = { reading: 0, meaning: 0, context: 0 }
  // 읽기 문제가 안 되는 단어(가나·카타카나)를 먼저 배정해야 전체 균형이 맞습니다.
  const order = [...picked].sort((a, b) => Number(canReading(a)) - Number(canReading(b)))
  const typeOf = new Map<number, QType>()
  for (const w of order) {
    const allowed: QType[] = canReading(w) ? ['reading', 'meaning', 'context'] : ['meaning', 'context']
    const min = Math.min(...allowed.map((t) => tally[t]))
    const candidates = allowed.filter((t) => tally[t] === min)
    const t = candidates[Math.floor(Math.random() * candidates.length)]
    tally[t]++
    typeOf.set(w.id, t)
  }
  return picked.map((w) => buildQuestion(w, typeOf.get(w.id)!))
}

/** 같은 유형으로 보기만 다시 섞어 재출제 */
export const rebuild = (qs: Question[]) => shuffle(qs).map((q) => buildQuestion(q.word, q.type))
