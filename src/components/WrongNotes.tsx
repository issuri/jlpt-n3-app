import { useState } from 'react'
import { dayOfWord, getWord } from '../data'
import type { WrongRecord } from '../lib/storage'
import { Ruby } from '../lib/furigana'
import { WordDetail } from './WordDetail'
import { Button, Card } from './ui'

export function WrongNotes({
  wrong,
  onRemove,
  onClear,
  onQuiz,
}: {
  wrong: Record<number, WrongRecord>
  onRemove: (id: number) => void
  onClear: () => void
  onQuiz: () => void
}) {
  const [open, setOpen] = useState<number | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const items = Object.entries(wrong)
    .map(([id, r]) => ({ w: getWord(Number(id)), r }))
    .filter((x): x is { w: NonNullable<typeof x.w>; r: WrongRecord } => !!x.w)
    .sort((a, b) => b.r.lastAt.localeCompare(a.r.lastAt))

  if (items.length === 0) {
    return (
      <Card className="px-6 py-12 text-center">
        <p className="font-jp text-[40px] leading-none text-ai/30">空</p>
        <p className="mt-4 text-[16px] font-semibold">오답노트가 비어 있어요</p>
        <p className="mt-1.5 text-[14.5px] text-mute">퀴즈에서 틀린 단어가 여기에 자동으로 모여요.</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px]">
          복습할 단어 <span className="font-bold text-ng">{items.length}</span>개
        </p>
        <div className="flex gap-2">
          <Button onClick={onQuiz} className="flex-1 sm:flex-none">
            오답만 퀴즈로 풀기
          </Button>
          {confirmClear ? (
            <Button
              variant="danger"
              onClick={() => {
                onClear()
                setConfirmClear(false)
              }}
              onBlur={() => setConfirmClear(false)}
            >
              정말 비우기
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => setConfirmClear(true)}>
              전체 비우기
            </Button>
          )}
        </div>
      </Card>

      <Card>
        <ul className="divide-y divide-line">
          {items.map(({ w, r }) => {
            const isOpen = open === w.id
            return (
              <li key={w.id}>
                <div className="flex items-center gap-2 pr-2 pl-5">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : w.id)}
                    aria-expanded={isOpen}
                    className="flex min-h-[64px] flex-1 items-center gap-4 py-2 text-left"
                  >
                    <span className="min-w-[5.5rem] shrink-0 font-jp sm:w-40 text-[21px] font-bold leading-[1.9]">
                      <Ruby src={w.ruby} />
                    </span>
                    <span className="flex-1 text-[14.5px] leading-snug">
                      {w.meaning}
                      <span className="mt-0.5 block text-[12.5px] text-faint">
                        Day {dayOfWord(w.id)}, {r.count > 0 ? `${r.count}번 틀림` : '단어 카드에서 담음'}
                      </span>
                    </span>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      aria-hidden
                      className={`shrink-0 text-faint transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    >
                      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(w.id)}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-faint hover:bg-ng-soft hover:text-ng"
                    aria-label={`${w.word} 오답노트에서 삭제`}
                    title="삭제"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                      <path
                        d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
                {isOpen && (
                  <div className="anim-in px-5 pb-5">
                    <WordDetail w={w} showWord={false} />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}
