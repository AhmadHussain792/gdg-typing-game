const DIFFICULTY_LABELS = { 1: 'Plain English', 2: 'Code' }

export default function Results({ stats, onHome }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 px-6 text-center">
      <p className="text-lg text-neutral-500">gdg-polyu@booth:~$ ./typing-test --results</p>

      <div className="gdg-border" style={{ '--gdg-border-radius': '22px' }}>
        <div className="flex flex-col items-center gap-8 px-14 py-10">
          <div>
            <p className="text-xl text-neutral-500">net wpm</p>
            <p className="text-8xl text-google-blue drop-shadow-[0_0_24px_rgba(66,133,244,0.5)]">
              {stats.netWpm}
            </p>
          </div>

          <div className="flex gap-10">
            <Stat label="gross wpm" value={stats.grossWpm} color="text-neutral-300" />
            <Stat label="accuracy" value={`${stats.accuracy}%`} color="text-google-green" />
          </div>

          <p className="text-neutral-600">
            {stats.correctKeystrokes} correct · {stats.incorrectKeystrokes} incorrect ·{' '}
            {stats.totalKeystrokes} total keystrokes
          </p>
          <p className="text-neutral-700">
            {stats.durationSeconds}s · {DIFFICULTY_LABELS[stats.difficulty]}
          </p>
        </div>
      </div>

      <div className="gdg-border" style={{ '--gdg-border-radius': '18px' }}>
        <button
          type="button"
          onClick={onHome}
          className="px-8 py-3 text-2xl text-google-yellow transition-colors hover:bg-google-yellow/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-google-yellow"
        >
          [ HOME ]
        </button>
      </div>
    </div>
  )
}

function Stat({ label, value, color }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`text-4xl ${color}`}>{value}</span>
      <span className="text-neutral-500">{label}</span>
    </div>
  )
}
