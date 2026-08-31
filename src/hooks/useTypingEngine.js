import { useCallback, useEffect, useRef, useState } from 'react'
import { TEXT_BANKS } from '../data/textBanks'

const BUFFER_LOOKAHEAD = 120

const TICK_INTERVAL_MS = 200

function createLineQueue(lines, separator = ' ') {
  let queue = [...lines]

  function refill() {
    queue = [...lines]
  }

  return function next() {
    if (queue.length === 0) refill()
    const line = queue.shift()
    return line
  }
}

function getLineSeparator(difficulty) {
  return difficulty === 2 ? '\n' : ' '
}

function computeStats({ totalKeystrokes, correctKeystrokes, incorrectKeystrokes, elapsedMinutes }) {
  const safeMinutes = elapsedMinutes > 0 ? elapsedMinutes : 1 / 60 // avoid /0 in the first tick
  const grossWpm = totalKeystrokes / 5 / safeMinutes
  const netWpm = Math.max(0, grossWpm - incorrectKeystrokes / 5 / safeMinutes)
  const accuracy = totalKeystrokes > 0 ? (correctKeystrokes / totalKeystrokes) * 100 : 100

  return {
    grossWpm: Math.round(grossWpm),
    netWpm: Math.round(netWpm),
    accuracy: Math.round(accuracy * 10) / 10,
  }
}

export function useTypingEngine({ difficulty, durationSeconds, onFinish }) {
  const [phase, setPhase] = useState('countdown')
  const [countdownValue, setCountdownValue] = useState(3)
  const [timeLeft, setTimeLeft] = useState(durationSeconds)
  const [typedBuffer, setTypedBuffer] = useState([]) 
  const [displayText, setDisplayText] = useState('')
  const [liveStats, setLiveStats] = useState({ grossWpm: 0, netWpm: 0, accuracy: 100 })

  
  const targetTextRef = useRef('')
  const typedBufferRef = useRef([]) 
  const totalKeystrokesRef = useRef(0) 
  const correctKeystrokesRef = useRef(0) 
  const incorrectKeystrokesRef = useRef(0) 
  const startTimeRef = useRef(null)
  const separatorRef = useRef(getLineSeparator(difficulty))
  const nextLineRef = useRef(createLineQueue(TEXT_BANKS[difficulty], separatorRef.current))
  const currentLineRef = useRef('')
  const tickIntervalRef = useRef(null)
  const countdownIntervalRef = useRef(null)

  const ensureBufferLength = useCallback(
    (minLength) => {
      if (difficulty === 2) {
        if (!currentLineRef.current) {
          currentLineRef.current = nextLineRef.current() ?? ''
        }
        setDisplayText(currentLineRef.current)
        return
      }

      while (targetTextRef.current.length < minLength + BUFFER_LOOKAHEAD) {
        const nextLine = nextLineRef.current()
        const needsSeparator = targetTextRef.current.length > 0 && !targetTextRef.current.endsWith('\n')
        targetTextRef.current += (needsSeparator ? separatorRef.current : '') + nextLine
      }
      setDisplayText(targetTextRef.current)
    },
    [difficulty],
  )

  
  useEffect(() => {
    if (difficulty === 2) {
      currentLineRef.current = nextLineRef.current() ?? ''
      setDisplayText(currentLineRef.current)
      return
    }

    ensureBufferLength(0)
  }, [difficulty, ensureBufferLength])

  const finishRound = useCallback(() => {
    clearInterval(tickIntervalRef.current)
    setPhase('finished')
    setTimeLeft(0)

    const stats = computeStats({
      totalKeystrokes: totalKeystrokesRef.current,
      correctKeystrokes: correctKeystrokesRef.current,
      incorrectKeystrokes: incorrectKeystrokesRef.current,
      elapsedMinutes: durationSeconds / 60,
    })

    onFinish({
      ...stats,
      totalKeystrokes: totalKeystrokesRef.current,
      correctKeystrokes: correctKeystrokesRef.current,
      incorrectKeystrokes: incorrectKeystrokesRef.current,
      durationSeconds,
      difficulty,
    })
  }, [difficulty, durationSeconds, onFinish])


  useEffect(() => {
    if (phase !== 'countdown') return undefined

    countdownIntervalRef.current = setInterval(() => {
      setCountdownValue((v) => {
        if (v <= 1) {
          clearInterval(countdownIntervalRef.current)
          startTimeRef.current = Date.now()
          setPhase('active')
          return 0
        }
        return v - 1
      })
    }, 1000)

    return () => clearInterval(countdownIntervalRef.current)
  }, [phase])


  useEffect(() => {
    if (phase !== 'active') return undefined

    tickIntervalRef.current = setInterval(() => {
      const elapsedMs = Date.now() - startTimeRef.current
      const elapsedSeconds = elapsedMs / 1000
      const remaining = Math.max(0, durationSeconds - elapsedSeconds)

      setTimeLeft(Math.ceil(remaining))

      setLiveStats(
        computeStats({
          totalKeystrokes: totalKeystrokesRef.current,
          correctKeystrokes: correctKeystrokesRef.current,
          incorrectKeystrokes: incorrectKeystrokesRef.current,
          elapsedMinutes: elapsedSeconds / 60,
        }),
      )

      if (remaining <= 0) {
        finishRound()
      }
    }, TICK_INTERVAL_MS)

    return () => clearInterval(tickIntervalRef.current)
  }, [phase, durationSeconds, finishRound])


  useEffect(() => {
    if (phase !== 'active') return undefined

    function handleKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return 

      if (e.key === 'Backspace') {
        e.preventDefault()
        setTypedBuffer((prev) => {
          if (prev.length === 0) return prev
          const next = prev.slice(0, -1)
          typedBufferRef.current = next
          return next
        })
        return
      }

      if (e.key.length !== 1) return
      e.preventDefault()

      const index = typedBufferRef.current.length
      if (difficulty === 2) {
        const targetLine = currentLineRef.current
        const targetChar = targetLine[index]
        const isCorrect = e.key === targetChar

        totalKeystrokesRef.current += 1
        if (isCorrect) correctKeystrokesRef.current += 1
        else incorrectKeystrokesRef.current += 1

        setTypedBuffer((prev) => {
          const next = [...prev, { char: e.key, correct: isCorrect }]
          typedBufferRef.current = next

          if (next.length >= targetLine.length) {
            const nextLine = nextLineRef.current() ?? targetLine
            currentLineRef.current = nextLine
            setDisplayText(nextLine)
            const cleared = []
            typedBufferRef.current = cleared
            return cleared
          }

          return next
        })
        return
      }

      ensureBufferLength(index + 1)
      const targetChar = targetTextRef.current[index]
      const isCorrect = e.key === targetChar

      totalKeystrokesRef.current += 1
      if (isCorrect) correctKeystrokesRef.current += 1
      else incorrectKeystrokesRef.current += 1

      setTypedBuffer((prev) => {
        const next = [...prev, { char: e.key, correct: isCorrect }]
        typedBufferRef.current = next
        return next
      })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase, difficulty, ensureBufferLength])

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