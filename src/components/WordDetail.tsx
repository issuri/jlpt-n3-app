import type { Word } from '../data'
import { Ruby, Sentence, useKanaMode } from '../lib/furigana'
import { PosTag } from './ui'

/** 해설 카드 내용: 읽기 · 뜻 · 품사/뉘앙스 · 예문 */
export function WordDetail({ w, showWord = true }: { w: Word; showWord?: boolean }) {
  const hasKanji = w.ruby.includes('{')
  const kana = useKanaMode()
  return (
    <div className="space-y-4">
      {showWord && (
        <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
          <p className="font-jp text-[30px] font-bold leading-[1.6] sm:text-[34px]">
            <Ruby src={w.ruby} />
          </p>
          <p className="pb-2 text-[17px] font-semibold">{w.meaning}</p>
        </div>
      )}

      <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-2.5 text-[15px] leading-relaxed">
        {hasKanji && (
          <>
            {/* 히라가나만 보기에서는 읽기가 이미 보이므로 한자 표기를 대신 보여줘요 */}
            <dt className="text-mute">{kana ? '한자' : '읽기'}</dt>
            <dd className="font-jp text-[17px] font-bold text-ai-deep">{kana ? w.word : w.reading}</dd>
          </>
        )}
        {!showWord && (
          <>
            <dt className="text-mute">뜻</dt>
            <dd className="font-semibold">{w.meaning}</dd>
          </>
        )}
        <dt className="text-mute">품사</dt>
        <dd>
          <PosTag>{w.pos}</PosTag>
        </dd>
        <dt className="text-mute">팁</dt>
        <dd className="text-ink/90">{w.tip}</dd>
      </dl>

      <div className="rounded-xl bg-paper px-4 py-3.5">
        <p className="font-jp text-[18px] font-medium leading-[2.1]">
          <Sentence src={w.example} target="mark" />
        </p>
        <p className="mt-1 text-[14.5px] text-mute">{w.exampleKo}</p>
      </div>
    </div>
  )
}
