import { useState } from 'react'
import Home from './components/Home'
import TypingBoard from './components/TypingBoard'
import Results from './components/Results'
import CreditBadge from './components/CreditBadge'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [settings, setSettings] = useState(null)
  const [finalStats, setFinalStats] = useState(null)

  function handleStart(nextSettings) {
    setSettings(nextSettings)
    setScreen('playing')
  }

  function handleFinish(stats) {
    setFinalStats(stats)
    setScreen('results')
  }

  function handleReturnHome() {
    setScreen('home')
  }

  const currentScreen =
    screen === 'playing' ? (
      <TypingBoard settings={settings} onFinish={handleFinish} onExit={handleReturnHome} />
    ) : screen === 'results' ? (
      <Results stats={finalStats} onHome={handleReturnHome} />
    ) : (
      <Home onStart={handleStart} />
    )

  return (
    <>
      <img
        src="/gdg_logo.png"
        alt="GDG logo"
        className="pointer-events-none fixed left-4 top-4 z-50 h-[clamp(2.25rem,3vw,3.25rem)] w-auto object-contain opacity-90 drop-shadow-[0_0_12px_rgba(66,133,244,0.35)]"
      />
      <CreditBadge />
      {currentScreen}
    </>
  )
}
