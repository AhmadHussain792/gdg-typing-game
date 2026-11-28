import { useEffect, useRef } from 'react'
import { useTypingEngine } from '../hooks/useTypingEngine'
import GdgBorder from './GdgBorder'

export default function TypingBoard({ settings, onFinish, onExit }) {
  const { phase, countdownValue, timeLeft, displayText, typedBuffer, cursorIndex, liveStats } =
    useTypingEngine({
      difficulty: settings.difficulty,
      durationSeconds: settings.time,
      onFinish,
    })

  const cursorRef = useRef(null)
  const textBoxRef = useRef(null)


  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onExit])

  // Keep the cursor's line second from the top of the text box. Only scrolls the
  // box itself (never the page), and only when the cursor moves to a new line.
  useEffect(() => {
    const box = textBoxRef.current
    const cursor = cursorRef.current
    if (!box || !cursor) return
    const lineHeight = parseFloat(getComputedStyle(box).lineHeight)
    const cursorLine = Math.floor(cursor.offsetTop / lineHeight)
    const target = Math.max(0, (cursorLine - 1) * lineHeight)
    if (Math.abs(box.scrollTop - target) > 1) {
      box.scrollTo({ top: target, behavior: 'smooth' })
    }
  }, [cursorIndex, displayText])

  if (phase === 'countdown') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <span className="text-xl text-neutral-500">gdg-polyu@booth:~$ get-ready</span>
        <span className="text-9xl text-google-yellow drop-shadow-[0_0_20px_rgba(251,188,4,0.4)]">
          {countdownValue}
        </span>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center gap-8 px-6 py-16">
      <div className="flex w-full max-w-3xl justify-between text-2xl">
        <span className="text-google-yellow">{timeLeft}s</span>
        <span className="text-neutral-500">
          <span className="text-google-blue">{liveStats.netWpm}</span> wpm ·{' '}
          <span className="text-google-green">{liveStats.accuracy}%</span> acc
        </span>
      </div>

      <GdgBorder radius={20} className="w-full max-w-3xl">
        <div className="p-6">
          {/* Terminal window chrome */}
          <div className="mb-4 flex items-center gap-3 border-b border-neutral-800 pb-3">
            <span className="flex gap-1.5">
              <span className="h-3 w-3 bg-google-red" />
              <span className="h-3 w-3 bg-google-yellow" />
              <span className="h-3 w-3 bg-google-green" />
            </span>
            <span className="truncate text-lg text-neutral-500">
              gdg-polyu@booth:~$ ./typing-test --level={settings.difficulty} --time={settings.time}s
            </span>
          </div>

          <div
            ref={textBoxRef}
            className="relative max-h-40 overflow-hidden whitespace-pre-wrap text-left text-2xl leading-relaxed shadow-[0_0_30px_rgba(66,133,244,0.08)]">
            {displayText.split('').map((char, i) => {
              const typed = typedBuffer[i]
              const isCursor = i === cursorIndex
              

              let className = 'text-google-blue/40'
              if (typed) {
                className = typed.correct
                  ? 'text-google-green'
                  : 'text-google-red bg-google-red/15 shadow-[0_0_6px_rgba(234,67,53,0.6)]'
              }
              if (isCursor) {
                className = 'bg-google-yellow text-arcade-bg animate-blink'
              }

              return (
                <span key={i} ref={isCursor ? cursorRef : null} className={className}>
                  {char}
                </span>
              )
            })}
          </div>
        </div>
      </GdgBorder>

      <p className="text-neutral-600">esc — quit to home</p>
    </div>
  )
}
