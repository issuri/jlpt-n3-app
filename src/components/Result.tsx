import type { Question } from '../lib/quiz'
import { Ruby } from '../lib/furigana'
import { Button, Card } from './ui'

export function Result({
  label,
  questions,
  picks,
  isWrongReview,
  onRetryWrong,
  onRestart,
  onHome,
  onClearCorrect,
}: {
  label: string
  questions: Question[]
  picks: number[]
  isWrongReview: boolean
  onRetryWrong: () => void
  onRestart: () => void
  onHome: () => void
  onClearCorrect: (ids: number[]) => void
}) {
  const total = questions.length
  const wrong = questions.filter((q, i) => picks[i] !== q.answer)
  const correctIds = questions.filter((q, i) => picks[i] === q.answer).map((q) => q.word.id)
  const correct = total - wrong.length
  const rate = Math.round((correct / total) * 100)
  const message =
    rate === 100 ? '전부 맞혔어요. 이 세트는 완벽해요!' : rate >= 80 ? '합격권이에요. 틀린 단어만 한 번 더 볼까요?' : rate >= 60 ? '조금만 더! 틀린 단어를 다시 풀어 보세요.' : '처음엔 누구나 어려워요. 단어 카드로 먼저 외우고 다시 도전해요.'

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-safe pb-16 sm:px-6">
      <Card className="anim-in mt-6 overflow-hidden">
        <div className="px-6 pt-7 pb-6 text-center sm:px-10">
          <p className="text-[14px] font-semibold text-ai-deep">{label} 결과</p>
          <p className="mt-3 font-jp text-[56px] font-bold leading-none tabular-nums text-ink">
            {correct}
            <span className="text-[28px] text-faint"> / {total}</span>
          </p>
          <p className="mt-3 text-[15px]">
            정답률 <span className="font-bold text-ai">{rate}%</span>
          </p>
          <div className="mx-auto mt-4 h-2 max-w-xs overflow-hidden rounded-full bg-ng-soft">
            <div className="h-full rounded-full bg-ok" style={{ width: `${rate}%` }} />
          </div>
          <p className="mt-4 text-[14.5px] text-mute">{message}</p>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-line bg-paper/40 px-6 py-5 sm:flex-row sm:px-10">
          {wrong.length > 0 && (
            <Button onClick={onRetryWrong} className="sm:flex-1">
              틀린 문제만 다시 풀기 ({wrong.length})
            </Button>
          )}
          <Button variant={wrong.length ? 'secondary' : 'primary'} onClick={onRestart} className="sm:flex-1">
            처음부터 다시 풀기
          </Button>
        </div>
      </Card>

      {isWrongReview && correctIds.length > 0 && (
        <Card className="mt-4 flex flex-col items-start gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14.5px]">이번에 맞힌 {correctIds.length}개 단어를 오답노트에서 지울까요?</p>
          <Button variant="secondary" onClick={() => onClearCorrect(correctIds)} className="min-h-[44px] shrink-0">
            맞힌 단어 지우기
          </Button>
        </Card>
      )}

      {wrong.length > 0 && (
        <Card className="mt-4">
          <h2 className="px-6 pt-5 pb-2 text-[15px] font-bold">틀린 단어 {wrong.length}개</h2>
          <ul className="divide-y divide-line px-6 pb-3">
            {wrong.map((q) => (
              <li key={q.word.id} className="flex items-baseline justify-between gap-4 py-3">
                <span className="font-jp text-[20px] font-bold leading-[1.9]">
                  <Ruby src={q.word.ruby} />
                </span>
                <span className="text-right text-[14.5px] text-mute">{q.word.meaning}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mt-6 text-center">
        <Button variant="ghost" onClick={onHome}>
          홈으로
        </Button>
      </div>
    </div>
  )
}
