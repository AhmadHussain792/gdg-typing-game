import { useCallback, useEffect, useRef, useState } from 'react'
import { TEXT_BANKS } from '../data/textBanks'

// Characters kept loaded past the cursor, so the box always has a few lines to scroll into.
const BUFFER_LOOKAHEAD = 300

const TICK_INTERVAL_MS = 200

const CODE_DIFFICULTY = 2

function shuffled(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// Hands out lines in a random order; reshuffles once every line has been used.
// Never repeats the same line back-to-back across a reshuffle.
function createLineQueue(lines) {
  let queue = []
  let previous = null

  return function next() {
    if (queue.length === 0) {
      queue = shuffled(lines)
      if (queue.length > 1 && queue[0] === previous) {
        ;[queue[0], queue[queue.length - 1]] = [queue[queue.length - 1], queue[0]]
      }
    }
    previous = queue.shift()
    return previous
  }
}

function countCorrect(buffer) {
  let correct = 0
  for (const entry of buffer) if (entry.correct) correct += 1
  return correct
}

// WPM is scored from the text left on screen (after corrections), so retyping a
// character after Backspace can't inflate the score. Accuracy is scored from raw
// keystrokes, so every mistake still counts against it.
function computeStats({ typedChars, correctChars, totalKeystrokes, correctKeystrokes, elapsedMinutes }) {
  const safeMinutes = elapsedMinutes > 0 ? elapsedMinutes : 1 / 60 // avoid /0 in the first tick
  const grossWpm = typedChars / 5 / safeMinutes
  const netWpm = correctChars / 5 / safeMinutes
  const accuracy = totalKeystrokes > 0 ? (correctKeystrokes / totalKeystrokes) * 100 : 100

  return {
    grossWpm: Math.round(grossWpm),
    netWpm: Math.round(netWpm),
    accuracy: Math.round(accuracy * 10) / 10,
  }
}

export function useTypingEngine({ difficulty, durationSeconds, onFinish }) {
  const isCodeMode = difficulty === CODE_DIFFICULTY

  const [phase, setPhase] = useState('countdown')
  const [countdownValue, setCountdownValue] = useState(3)
  const [timeLeft, setTimeLeft] = useState(durationSeconds)
  const [typedBuffer, setTypedBuffer] = useState([])
  const [displayText, setDisplayText] = useState('')
  const [liveStats, setLiveStats] = useState({ grossWpm: 0, netWpm: 0, accuracy: 100 })
  const [nextLine] = useState(() => createLineQueue(TEXT_BANKS[difficulty]))

  const targetTextRef = useRef('')
  const currentLineRef = useRef('')
  const typedBufferRef = useRef([])
  // Characters from code lines that were already completed and cleared from the buffer.
  const committedTypedRef = useRef(0)
  const committedCorrectRef = useRef(0)
  const totalKeystrokesRef = useRef(0)
  const correctKeystrokesRef = useRef(0)
  const incorrectKeystrokesRef = useRef(0)
  const startTimeRef = useRef(null)
  const tickIntervalRef = useRef(null)

  const ensureBufferLength = useCallback(
    (minLength) => {
      if (targetTextRef.current.length >= minLength + BUFFER_LOOKAHEAD) return
      while (targetTextRef.current.length < minLength + BUFFER_LOOKAHEAD) {
        const separator = targetTextRef.current.length > 0 ? ' ' : ''
        targetTextRef.current += separator + nextLine()
      }
      setDisplayText(targetTextRef.current)
    },
    [nextLine],
  )

  const getStats = useCallback(
    (elapsedMinutes) => {
      const buffer = typedBufferRef.current
      return computeStats({
        typedChars: committedTypedRef.current + buffer.length,
        correctChars: committedCorrectRef.current + countCorrect(buffer),
        totalKeystrokes: totalKeystrokesRef.current,
        correctKeystrokes: correctKeystrokesRef.current,
        elapsedMinutes,
      })
    },
    [],
  )

  // Load the first text. Guarded so StrictMode's double effect run doesn't skip a line.
  useEffect(() => {
    if (isCodeMode) {
      if (!currentLineRef.current) currentLineRef.current = nextLine()
      setDisplayText(currentLineRef.current)
      return
    }
    ensureBufferLength(0)
  }, [isCodeMode, nextLine, ensureBufferLength])

  const finishRound = useCallback(() => {
    clearInterval(tickIntervalRef.current)
    setPhase('finished')
    setTimeLeft(0)

    onFinish({
      ...getStats(durationSeconds / 60),
      totalKeystrokes: totalKeystrokesRef.current,
      correctKeystrokes: correctKeystrokesRef.current,
      incorrectKeystrokes: incorrectKeystrokesRef.current,
      durationSeconds,
      difficulty,
    })
  }, [difficulty, durationSeconds, onFinish, getStats])

  useEffect(() => {
    if (phase !== 'countdown') return undefined

    const timeoutId = setTimeout(() => {
      if (countdownValue <= 1) {
        startTimeRef.current = Date.now()
        setCountdownValue(0)
        setPhase('active')
      } else {
        setCountdownValue(countdownValue - 1)
      }
    }, 1000)

    return () => clearTimeout(timeoutId)
  }, [phase, countdownValue])

  useEffect(() => {
    if (phase !== 'active') return undefined

    tickIntervalRef.current = setInterval(() => {
      const elapsedSeconds = (Date.now() - startTimeRef.current) / 1000
      const remaining = Math.max(0, durationSeconds - elapsedSeconds)

      setTimeLeft(Math.ceil(remaining))
      setLiveStats(getStats(elapsedSeconds / 60))

      if (remaining <= 0) {
        finishRound()
      }
    }, TICK_INTERVAL_MS)

    return () => clearInterval(tickIntervalRef.current)
  }, [phase, durationSeconds, finishRound, getStats])

  useEffect(() => {
    if (phase !== 'active') return undefined

    function updateBuffer(next) {
      typedBufferRef.current = next
      setTypedBuffer(next)
    }

    function handleKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return

      const buffer = typedBufferRef.current

      if (e.key === 'Backspace') {
        e.preventDefault()
        if (buffer.length > 0) updateBuffer(buffer.slice(0, -1))
        return
      }

      if (e.key.length !== 1) return
      e.preventDefault()

      const index = buffer.length
      if (!isCodeMode) ensureBufferLength(index + 1)
      const target = isCodeMode ? currentLineRef.current : targetTextRef.current
      const isCorrect = e.key === target[index]

      totalKeystrokesRef.current += 1
      if (isCorrect) correctKeystrokesRef.current += 1
      else incorrectKeystrokesRef.current += 1

      const next = [...buffer, { char: e.key, correct: isCorrect }]

      // Code mode: a finished line is banked and the next line replaces it.
      if (isCodeMode && next.length >= target.length) {
        committedTypedRef.current += next.length
        committedCorrectRef.current += countCorrect(next)
        currentLineRef.current = nextLine()
        setDisplayText(currentLineRef.current)
        updateBuffer([])
        return
      }

      updateBuffer(next)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase, isCodeMode, nextLine, ensureBufferLength])

  return {
    phase,
    countdownValue,
    timeLeft,
    displayText,
    typedBuffer,
    cursorIndex: typedBuffer.length,
    liveStats,
  }
}
