import { useEffect, useState } from 'react'
import { TIME_OPTIONS, DIFFICULTY_OPTIONS } from '../data/textBanks'
import GdgBorder from './GdgBorder'

const DIFFICULTY_LABELS = { 1: 'Plain English', 2: 'Code' }

const ACTIVE_CLASSES = {
  blue: 'border-google-blue text-google-blue bg-google-blue/10',
  green: 'border-google-green text-google-green bg-google-green/10',
}

export default function Home({ onStart }) {
  const [time, setTime] = useState(TIME_OPTIONS[1])
  const [difficulty, setDifficulty] = useState(DIFFICULTY_OPTIONS[0])

  function handleStart() {
    onStart({ time, difficulty })
  }

  // Enter always starts the game. preventDefault stops a focused option button
  // from also being "clicked" by the same keypress.
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key !== 'Enter' || e.repeat) return
      e.preventDefault()
      onStart({ time, difficulty })
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [time, difficulty, onStart])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-12 px-6 text-center">
      <div>
        <p className="text-xl text-google-green">gdg-polyu@booth:~$ ./typing-test</p>
        <h1 className="mt-2 text-5xl text-google-yellow drop-shadow-[0_0_14px_rgba(251,188,4,0.35)] sm:text-6xl">
          GDG POLYU TYPING TEST
        </h1>
        <p className="mt-3 text-lg text-neutral-500">Select your options, then Start or hit Enter.</p>
      </div>

      <div className="flex flex-wrap items-start justify-center gap-10">
        <SelectorGroup
          label="Time"
          options={TIME_OPTIONS}
          value={time}
          onChange={setTime}
          renderLabel={(opt) => `${opt}s`}
          activeColor="blue"
        />
        <SelectorGroup
          label="Difficulty"
          options={DIFFICULTY_OPTIONS}
          value={difficulty}
          onChange={setDifficulty}
          renderLabel={(opt) => DIFFICULTY_LABELS[opt]}
          activeColor="green"
        />
      </div>

      <GdgBorder radius={20}>
        <button
          type="button"
          onClick={handleStart}
          className="px-10 py-4 text-3xl text-google-yellow transition-colors hover:bg-google-yellow/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-google-yellow"
        >
          [ START GAME ]
        </button>
      </GdgBorder>
    </div>
  )
}

function SelectorGroup({ label, options, value, onChange, renderLabel, activeColor }) {
  const activeClasses = ACTIVE_CLASSES[activeColor]

  return (
    <div>
      <p className="mb-3 text-lg text-neutral-500">{label}</p>
      <div className="flex flex-col gap-2">
        {options.map((option) => {
          const active = option === value
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={`border px-4 py-1.5 text-left text-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-google-yellow ${
                active ? activeClasses : 'border-neutral-700 text-neutral-500 hover:border-neutral-500'
              }`}
            >
              {active ? '[x] ' : '[ ] '}
              {renderLabel(option)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
