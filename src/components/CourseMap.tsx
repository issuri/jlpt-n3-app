import { COURSE_DAYS, DAYS } from '../data'
import { isPassed, type Store } from '../lib/storage'

/** 40일 코스 지도: 회차 선택 + 진행 상황 */
export function CourseMap({ store, current, onSelect }: { store: Store; current: number; onSelect: (day: number) => void }) {
  const available = new Set(DAYS.map((d) => d.day))
  const passed = DAYS.filter((d) => isPassed(store.days[d.day])).length

  return (
    <section className="rounded-2xl bg-card px-5 pt-4 pb-5 ring-1 ring-line sm:px-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-bold">{COURSE_DAYS}일 코스</h2>
        <p className="text-[13px] text-mute">
          통과 <b className="tabular-nums text-ink">{passed}</b> / {COURSE_DAYS}일
        </p>
      </div>
      <ol className="mt-3 grid grid-cols-8 gap-1.5 sm:grid-cols-10 sm:gap-2" aria-label="회차 선택">
        {Array.from({ length: COURSE_DAYS }, (_, i) => i + 1).map((n) => {
          const open = available.has(n)
          const rec = store.days[n]
          const selected = n === current
          let tone = 'bg-card text-ink ring-1 ring-line hover:ring-ai/50'
          if (isPassed(rec)) tone = 'bg-ai text-white ring-1 ring-ai'
          else if (rec) tone = 'bg-ai-soft text-ai-deep ring-1 ring-ai/20'
          if (!open) tone = 'bg-transparent text-faint/70 ring-1 ring-dashed ring-line'
          return (
            <li key={n}>
              <button
                type="button"
                disabled={!open}
                onClick={() => onSelect(n)}
                aria-current={selected ? 'true' : undefined}
                aria-label={
                  open
                    ? `Day ${n}${rec ? `, 최고 ${rec.best}%` : ''}${isPassed(rec) ? ', 통과' : ''}`
                    : `Day ${n}, 준비 중`
                }
                title={open ? (rec ? `최고 정답률 ${rec.best}%` : '아직 안 풀었어요') : '준비 중'}
                className={`relative grid aspect-square w-full min-h-[38px] place-items-center rounded-lg text-[13.5px] font-bold tabular-nums transition-colors ${tone} ${
                  selected ? 'outline-2 outline-offset-2 outline-ai' : ''
                } ${open ? '' : 'border border-dashed border-line ring-0'}`}
              >
                {n}
              </button>
            </li>
          )
        })}
      </ol>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-mute">
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-ai" /> 통과 (50문제 정답률 80% 이상)
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-ai-soft ring-1 ring-ai/20" /> 도전 중
        </li>
        {available.size < COURSE_DAYS && (
          <li className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-dashed border-line" /> 준비 중
          </li>
        )}
      </ul>
    </section>
  )
}
