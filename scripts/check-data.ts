/**
 * 단어 데이터 검사: npm run check:data
 * - 회차별 50단어, id 연속(Day N = (N-1)*50+1 ~ N*50), 전체 중복 없음
 * - 루비 표기와 word / reading 일치, 예문 속 [[대상]] = 단어 루비
 * - 읽기 오답 보기가 정답과 겹치지 않음
 * - contextExclude 가 같은 회차의 같은 품사를 가리킴
 * - 문맥 문제 오답 후보가 3개 미만이면 contextDistractors 로 직접 지정했는지
 */
import { DAYS } from '../src/data/index.ts'

const plain = (s: string) => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1')
const readingOf = (s: string) => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2')
const hasKanji = (s: string) => /[一-鿿々]/.test(s)

const errors: string[] = []
const warns: string[] = []
const seenWord = new Map<string, number>()
const seenId = new Set<number>()

for (const d of DAYS) {
  if (d.words.length !== 50) errors.push(`Day ${d.day}: 단어 수 ${d.words.length}개 (50개 필요)`)
  const ids = new Set(d.words.map((w) => w.id))
  d.words.forEach((w, i) => {
    const tag = `Day ${d.day} #${w.id} ${w.word}`
    const expectId = (d.day - 1) * 50 + i + 1
    if (w.id !== expectId) errors.push(`${tag}: id가 ${expectId}이어야 해요`)
    if (seenId.has(w.id)) errors.push(`${tag}: id 중복`)
    seenId.add(w.id)
    if (seenWord.has(w.word)) errors.push(`${tag}: 단어 중복 (id ${seenWord.get(w.word)})`)
    seenWord.set(w.word, w.id)

    if (plain(w.ruby) !== w.word) errors.push(`${tag}: ruby(${w.ruby})와 word가 달라요`)
    if (hasKanji(w.word) && readingOf(w.ruby) !== w.reading)
      errors.push(`${tag}: ruby 읽기(${readingOf(w.ruby)})와 reading(${w.reading})이 달라요`)
    if (hasKanji(w.word) !== !!w.readingDistractors)
      errors.push(`${tag}: 한자가 있으면 readingDistractors가 있어야 하고, 없으면 없어야 해요`)

    // 예문 속 한자는 모두 루비가 있어야 함
    const bare = w.example.replace(/\{[^}]+\}/g, '').replace(/\[\[|\]\]/g, '')
    if (/[一-鿿々]/.test(bare)) errors.push(`${tag}: 예문에 루비 없는 한자가 있어요 → ${bare}`)

    const targets = [...w.example.matchAll(/\[\[(.*?)\]\]/g)]
    if (targets.length !== 1) errors.push(`${tag}: 예문에 [[대상]]이 정확히 1개 있어야 해요`)
    else if (targets[0][1] !== w.ruby) errors.push(`${tag}: 예문 대상(${targets[0][1]})이 ruby(${w.ruby})와 달라요`)

    const rd = w.readingDistractors ?? []
    if (rd.includes(w.reading)) errors.push(`${tag}: 읽기 오답에 정답이 있어요`)
    if (new Set(rd).size !== rd.length) errors.push(`${tag}: 읽기 오답이 중복돼요`)

    const allById = new Map(DAYS.flatMap((dd) => dd.words.map((v) => [v.id, v] as const)))
    for (const x of w.contextDistractors ?? []) {
      const o = allById.get(x)
      if (!o) errors.push(`${tag}: contextDistractors ${x}가 없어요`)
      else if (o.posGroup !== w.posGroup) errors.push(`${tag}: contextDistractors ${x}(${o.word})는 다른 품사예요`)
      if (x === w.id) errors.push(`${tag}: contextDistractors에 자기 자신이 있어요`)
    }
    if (w.contextDistractors && new Set(w.contextDistractors).size !== 3) errors.push(`${tag}: contextDistractors 중복`)
    const pool = d.words.filter((v) => v.posGroup === w.posGroup && v.id !== w.id && !(w.contextExclude ?? []).includes(v.id))
    if (pool.length < 3 && !w.contextDistractors)
      errors.push(`${tag}: 같은 회차·품사 오답 후보가 ${pool.length}개뿐이에요. contextDistractors로 3개를 지정해 주세요`)
    for (const x of w.contextExclude ?? []) {
      const o = d.words.find((v) => v.id === x)
      if (!o || !ids.has(x)) errors.push(`${tag}: contextExclude ${x}가 같은 회차에 없어요`)
      else if (o.posGroup !== w.posGroup) warns.push(`${tag}: contextExclude ${x}(${o.word})는 다른 품사예요`)
    }
  })
}

for (const w of warns) console.log('  참고:', w)
if (errors.length) {
  for (const e of errors) console.error('  오류:', e)
  console.error(`\n데이터 오류 ${errors.length}건`)
  process.exit(1)
}
console.log(`\n${DAYS.length}개 회차, ${seenId.size}단어 검사 통과`)
