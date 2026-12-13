import { Fragment, type ReactNode } from 'react'

type Seg = { kind: 'text'; text: string } | { kind: 'ruby'; base: string; rt: string }

/** `{漢字|かんじ}` 표기를 루비 세그먼트로 나눕니다. */
export function parseRuby(src: string): Seg[] {
  const out: Seg[] = []
  const re = /\{([^|}]+)\|([^}]+)\}/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ kind: 'text', text: src.slice(last, m.index) })
    out.push({ kind: 'ruby', base: m[1], rt: m[2] })
    last = m.index + m[0].length
  }
  if (last < src.length) out.push({ kind: 'text', text: src.slice(last) })
  return out
}

/** 후리가나 표기를 제거한 순수 텍스트 */
export const plain = (src: string) => src.replace(/\{([^|}]+)\|[^}]+\}/g, '$1').replace(/\[\[|\]\]/g, '')

/** 루비 문자열 렌더링. rt는 항상 렌더링하고, 숨김 여부는 상위 .furi-off 클래스로 제어합니다. */
export function Ruby({ src }: { src: string }) {
  return (
    <>
      {parseRuby(src).map((s, i) =>
        s.kind === 'text' ? (
          <Fragment key={i}>{s.text}</Fragment>
        ) : (
          <ruby key={i}>
            {s.base}
            <rt>{s.rt}</rt>
          </ruby>
        ),
      )}
    </>
  )
}

/** 예문 렌더링: `[[ ]]` 대상 부분을 빈칸 또는 강조로 표시 */
export function Sentence({
  src,
  target,
}: {
  src: string
  /** blank: 빈칸으로, mark: 강조 표시 */
  target: 'blank' | 'mark'
}) {
  const parts = src.split(/(\[\[.*?\]\])/)
  const nodes: ReactNode[] = parts.map((p, i) => {
    if (p.startsWith('[[')) {
      const inner = p.slice(2, -2)
      if (target === 'blank')
        return (
          <span key={i} aria-label="빈칸" className="mx-1 border-b-2 border-ai">
            {'\u3000\u3000\u3000\u3000'}
          </span>
        )
      return (
        <span key={i} className="rounded-[3px] bg-ai-soft px-0.5 font-bold text-ai-deep">
          <Ruby src={inner} />
        </span>
      )
    }
    return <Ruby key={i} src={p} />
  })
  return <>{nodes}</>
}
