import { useState, useEffect, useCallback } from 'react'

interface Dose {
  id: number
  time: Date
  medication: string
}

interface Medication {
  name: string
  maxDaily: number
  doseSize: string
}

const DEFAULT_MEDICATIONS: Medication[] = [
  { name: 'Sertraline (Zoloft)', maxDaily: 200, doseSize: '50mg' },
  { name: 'Fluoxetine (Prozac)', maxDaily: 80, doseSize: '20mg' },
  { name: 'Escitalopram (Lexapro)', maxDaily: 20, doseSize: '10mg' },
  { name: 'Venlafaxine (Effexor)', maxDaily: 375, doseSize: '75mg' },
  { name: 'Bupropion (Wellbutrin)', maxDaily: 450, doseSize: '150mg' },
  { name: 'Custom Medication', maxDaily: 4, doseSize: '1 dose' },
]

const BEAR_MOODS = [
  { range: [0, 0], mood: 'sleeping', emoji: '😴', message: 'BEAR HIBERNATING... MARKET CLOSED' },
  { range: [1, 1], mood: 'calm', emoji: '🐻', message: 'Bear is watching the charts...' },
  { range: [2, 2], mood: 'alert', emoji: '🐻', message: 'Bear senses volatility...' },
  { range: [3, 3], mood: 'angry', emoji: '😠', message: 'BEAR IS GETTING ANGRY!' },
  { range: [4, 100], mood: 'rage', emoji: '🤬', message: '⚠️ BEAR MARKET CRASH! STOP! ⚠️' },
]

const BEAR_QUOTES = [
  'PORTFOLIO DOWN 80%',
  'RECESSION INCOMING',
  'HODL THE LINE',
  'EVERYTHING IS FINE 🔥',
  'BUY THE DIP THEY SAID',
  'DIAMOND HANDS 💎',
  'SELL SELL SELL',
  'THIS IS FINE',
  'CAPITULATION IMMINENT',
  'BEAR MARKET RALLY',
]

export default function App() {
  const [doses, setDoses] = useState<Dose[]>(() => {
    const saved = localStorage.getItem('bearDoses')
    if (saved) {
      const parsed = JSON.parse(saved)
      return parsed.map((d: { id: number; time: string; medication: string }) => ({ ...d, time: new Date(d.time) }))
    }
    return []
  })
  const [selectedMed, setSelectedMed] = useState<Medication>(DEFAULT_MEDICATIONS[0])
  const [showWarning, setShowWarning] = useState(false)
  const [rageMode, setRageMode] = useState(false)
  const [currentQuote, setCurrentQuote] = useState(BEAR_QUOTES[0])
  const [tickerPosition, setTickerPosition] = useState(0)

  const todaysDoses = doses.filter(d => {
    const today = new Date()
    return d.time.toDateString() === today.toDateString() && d.medication === selectedMed.name
  })

  const doseCount = todaysDoses.length
  const maxDoses = Math.ceil(selectedMed.maxDaily / parseInt(selectedMed.doseSize))
  const bearMood = BEAR_MOODS.find(m => doseCount >= m.range[0] && doseCount <= m.range[1]) || BEAR_MOODS[BEAR_MOODS.length - 1]
  const dangerLevel = Math.min((doseCount / maxDoses) * 100, 100)

  useEffect(() => {
    localStorage.setItem('bearDoses', JSON.stringify(doses))
  }, [doses])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote(BEAR_QUOTES[Math.floor(Math.random() * BEAR_QUOTES.length)])
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerPosition(prev => prev - 1)
    }, 30)
    return () => clearInterval(interval)
  }, [])

  const triggerRage = useCallback(() => {
    setRageMode(true)
    setTimeout(() => setRageMode(false), 500)
  }, [])

  const addDose = () => {
    if (doseCount >= maxDoses) {
      setShowWarning(true)
      triggerRage()
      return
    }
    
    const newDose: Dose = {
      id: Date.now(),
      time: new Date(),
      medication: selectedMed.name,
    }
    setDoses(prev => [...prev, newDose])
    
    if (doseCount >= 2) {
      triggerRage()
    }
  }

  const removeDose = (id: number) => {
    setDoses(prev => prev.filter(d => d.id !== id))
  }

  const clearToday = () => {
    setDoses(prev => prev.filter(d => {
      const today = new Date()
      return d.time.toDateString() !== today.toDateString() || d.medication !== selectedMed.name
    }))
  }

  const AngryBear = ({ mood }: { mood: string }) => (
    <div className={`relative ${rageMode ? 'rage-mode' : ''}`}>
      <svg viewBox="0 0 200 200" className="w-48 h-48 md:w-64 md:h-64 mx-auto drop-shadow-2xl" style={{ filter: 'drop-shadow(0 0 20px rgba(220,0,0,0.5))' }}>
        {/* Bear Face */}
        <circle cx="100" cy="110" r="70" fill="#2a1a1a" stroke="#DC0000" strokeWidth="3"/>
        
        {/* Ears */}
        <circle cx="45" cy="55" r="25" fill="#2a1a1a" stroke="#DC0000" strokeWidth="2"/>
        <circle cx="155" cy="55" r="25" fill="#2a1a1a" stroke="#DC0000" strokeWidth="2"/>
        <circle cx="45" cy="55" r="12" fill="#DC0000" opacity="0.3"/>
        <circle cx="155" cy="55" r="12" fill="#DC0000" opacity="0.3"/>
        
        {/* Eyes - change based on mood */}
        {mood === 'sleeping' ? (
          <>
            <line x1="60" y1="95" x2="85" y2="95" stroke="#DC0000" strokeWidth="4" strokeLinecap="round"/>
            <line x1="115" y1="95" x2="140" y2="95" stroke="#DC0000" strokeWidth="4" strokeLinecap="round"/>
          </>
        ) : mood === 'rage' ? (
          <>
            {/* Angry X eyes */}
            <line x1="60" y1="85" x2="85" y2="105" stroke="#FF0000" strokeWidth="5" strokeLinecap="round"/>
            <line x1="85" y1="85" x2="60" y2="105" stroke="#FF0000" strokeWidth="5" strokeLinecap="round"/>
            <line x1="115" y1="85" x2="140" y2="105" stroke="#FF0000" strokeWidth="5" strokeLinecap="round"/>
            <line x1="140" y1="85" x2="115" y2="105" stroke="#FF0000" strokeWidth="5" strokeLinecap="round"/>
            {/* Rage veins */}
            <path d="M30 70 L40 85 L35 80 L45 95" stroke="#FF0000" strokeWidth="2" fill="none"/>
            <path d="M170 70 L160 85 L165 80 L155 95" stroke="#FF0000" strokeWidth="2" fill="none"/>
          </>
        ) : (
          <>
            <circle cx="72" cy="95" r={mood === 'angry' ? '14' : '12'} fill="#DC0000">
              <animate attributeName="r" values={mood === 'angry' ? '14;16;14' : '12;12;12'} dur="0.3s" repeatCount="indefinite"/>
            </circle>
            <circle cx="128" cy="95" r={mood === 'angry' ? '14' : '12'} fill="#DC0000">
              <animate attributeName="r" values={mood === 'angry' ? '14;16;14' : '12;12;12'} dur="0.3s" repeatCount="indefinite"/>
            </circle>
            {/* Eye glints */}
            <circle cx="76" cy="91" r="3" fill="#fff" opacity="0.5"/>
            <circle cx="132" cy="91" r="3" fill="#fff" opacity="0.5"/>
            {/* Angry eyebrows */}
            {(mood === 'angry' || mood === 'alert') && (
              <>
                <line x1="55" y1="75" x2="88" y2="82" stroke="#DC0000" strokeWidth="4" strokeLinecap="round"/>
                <line x1="145" y1="75" x2="112" y2="82" stroke="#DC0000" strokeWidth="4" strokeLinecap="round"/>
              </>
            )}
          </>
        )}
        
        {/* Snout */}
        <ellipse cx="100" cy="130" rx="30" ry="22" fill="#1a0a0a" stroke="#DC0000" strokeWidth="2"/>
        <ellipse cx="100" cy="125" rx="10" ry="7" fill="#DC0000"/>
        
        {/* Mouth - changes with mood */}
        {mood === 'sleeping' ? (
          <path d="M90 145 Q100 150 110 145" stroke="#DC0000" strokeWidth="2" fill="none"/>
        ) : mood === 'rage' ? (
          <>
            <path d="M75 145 Q100 175 125 145" stroke="#FF0000" strokeWidth="3" fill="#4A0000"/>
            {/* Fangs */}
            <path d="M82 148 L86 160 L90 148" fill="#fff"/>
            <path d="M110 148 L114 160 L118 148" fill="#fff"/>
          </>
        ) : mood === 'angry' ? (
          <path d="M80 145 Q100 160 120 145" stroke="#DC0000" strokeWidth="3" fill="none"/>
        ) : (
          <path d="M85 145 Q100 152 115 145" stroke="#DC0000" strokeWidth="2" fill="none"/>
        )}
        
        {/* Steam/anger marks for rage */}
        {(mood === 'rage' || mood === 'angry') && (
          <>
            <text x="25" y="40" fontSize="20" fill="#FF0000" opacity="0.8">
              <animate attributeName="y" values="40;35;40" dur="0.5s" repeatCount="indefinite"/>💢
            </text>
            <text x="165" y="40" fontSize="20" fill="#FF0000" opacity="0.8">
              <animate attributeName="y" values="40;35;40" dur="0.5s" repeatCount="indefinite"/>💢
            </text>
          </>
        )}
      </svg>
    </div>
  )

  return (
    <div className="min-h-screen ticker-bg relative overflow-hidden flex flex-col">
      {/* Claw marks background */}
      <div className="claw-marks"/>
      
      {/* Falling arrows background */}
      {[...Array(8)].map((_, i) => (
        <span 
          key={i} 
          className="falling-arrow"
          style={{ 
            left: `${10 + i * 12}%`, 
            animationDelay: `${i * 0.4}s`,
            fontSize: `${1 + Math.random()}rem`
          }}
        >
          📉
        </span>
      ))}
      
      {/* Stock Ticker Header */}
      <div className="bg-black/80 border-b-2 border-red-900 overflow-hidden py-2">
        <div 
          className="mono text-red-500 whitespace-nowrap text-sm flex gap-8"
          style={{ transform: `translateX(${tickerPosition % 1000}px)` }}
        >
          {[...Array(10)].map((_, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="text-red-400">$BEAR</span>
              <span className="text-red-600">▼ -99.9%</span>
              <span className="mx-4">|</span>
              <span className="text-red-300">{currentQuote}</span>
              <span className="mx-4">|</span>
              <span className="text-red-400">$DOSE</span>
              <span className="text-red-600">▼ CRITICAL</span>
              <span className="mx-4">|</span>
            </span>
          ))}
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-6 relative z-10">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="display text-5xl md:text-7xl text-red-500 glow-red tracking-wider mb-2">
            BEAR DOSE TRACKER
          </h1>
          <p className="mono text-red-400/70 text-sm">
            [ SURVIVING THE BEAR MARKET ONE DOSE AT A TIME ]
          </p>
        </header>

        {/* Main Content Grid */}
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          
          {/* Bear Display */}
          <div className="danger-border bg-black/60 rounded-lg p-6 box-glow">
            <div className="text-center">
              <AngryBear mood={bearMood.mood} />
              
              <div className={`mono text-lg mt-4 ${
                bearMood.mood === 'rage' ? 'text-red-400 animate-pulse' : 
                bearMood.mood === 'angry' ? 'text-red-500' : 'text-red-600'
              }`}>
                {bearMood.message}
              </div>
              
              {/* Danger Meter */}
              <div className="mt-6">
                <div className="flex justify-between mono text-xs text-red-400 mb-1">
                  <span>DANGER LEVEL</span>
                  <span>{dangerLevel.toFixed(0)}%</span>
                </div>
                <div className="h-4 bg-black border border-red-900 rounded overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      dangerLevel > 75 ? 'bg-red-500 animate-pulse' : 
                      dangerLevel > 50 ? 'bg-red-600' : 'bg-red-800'
                    }`}
                    style={{ width: `${dangerLevel}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Control Panel */}
          <div className="danger-border bg-black/60 rounded-lg p-6 box-glow">
            <h2 className="display text-2xl text-red-500 mb-4 border-b border-red-900 pb-2">
              CONTROL PANEL
            </h2>
            
            {/* Medication Select */}
            <div className="mb-4">
              <label className="mono text-xs text-red-400 block mb-2">SELECT MEDICATION</label>
              <select 
                value={selectedMed.name}
                onChange={(e) => setSelectedMed(DEFAULT_MEDICATIONS.find(m => m.name === e.target.value) || DEFAULT_MEDICATIONS[0])}
                className="w-full bg-black border-2 border-red-900 text-red-300 p-3 rounded mono text-sm focus:border-red-500 focus:outline-none"
              >
                {DEFAULT_MEDICATIONS.map(med => (
                  <option key={med.name} value={med.name}>{med.name}</option>
                ))}
              </select>
            </div>

            {/* Current Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-red-950/50 border border-red-900 rounded p-3 text-center">
                <div className="mono text-xs text-red-400">DOSES TODAY</div>
                <div className={`display text-4xl ${doseCount >= maxDoses ? 'text-red-400 animate-pulse' : 'text-red-500'}`}>
                  {doseCount}
                </div>
              </div>
              <div className="bg-red-950/50 border border-red-900 rounded p-3 text-center">
                <div className="mono text-xs text-red-400">MAX DOSES</div>
                <div className="display text-4xl text-red-700">{maxDoses}</div>
              </div>
            </div>

            {/* Dose Info */}
            <div className="bg-red-950/30 border border-red-900/50 rounded p-3 mb-6 mono text-xs text-red-400">
              <div className="flex justify-between">
                <span>Dose Size:</span>
                <span className="text-red-300">{selectedMed.doseSize}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Max Daily:</span>
                <span className="text-red-300">{selectedMed.maxDaily}mg</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={addDose}
                disabled={doseCount >= maxDoses}
                className={`w-full py-4 rounded font-bold text-lg tracking-wider transition-all ${
                  doseCount >= maxDoses 
                    ? 'bg-red-950 text-red-700 cursor-not-allowed' 
                    : 'bg-red-700 hover:bg-red-600 text-white hover:shadow-lg hover:shadow-red-500/50 active:scale-95'
                }`}
              >
                {doseCount >= maxDoses ? '⚠️ MAX REACHED ⚠️' : '💊 LOG DOSE'}
              </button>
              
              <button
                onClick={clearToday}
                className="w-full py-2 rounded border border-red-900 text-red-500 hover:bg-red-950 transition-all mono text-sm"
              >
                RESET TODAY
              </button>
            </div>
          </div>
        </div>

        {/* Today's Log */}
        {todaysDoses.length > 0 && (
          <div className="max-w-5xl mx-auto mt-6">
            <div className="danger-border bg-black/60 rounded-lg p-6 box-glow">
              <h2 className="display text-xl text-red-500 mb-4 border-b border-red-900 pb-2">
                📋 TODAY'S DOSE LOG
              </h2>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {todaysDoses.map((dose, index) => (
                  <div 
                    key={dose.id} 
                    className="flex justify-between items-center bg-red-950/30 border border-red-900/50 rounded p-3 mono text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-red-600">#{index + 1}</span>
                      <span className="text-red-400">
                        {dose.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-red-300">{selectedMed.doseSize}</span>
                    </div>
                    <button 
                      onClick={() => removeDose(dose.id)}
                      className="text-red-700 hover:text-red-400 transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Warning Modal */}
        {showWarning && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
            <div className="bg-red-950 border-4 border-red-500 rounded-lg p-8 max-w-md text-center animate-pulse">
              <div className="text-6xl mb-4">🚨</div>
              <h3 className="display text-3xl text-red-400 glow-red mb-4">
                MAXIMUM DOSE REACHED!
              </h3>
              <p className="mono text-red-300 mb-6">
                The bear is FURIOUS! You've hit your daily limit. 
                Please wait until tomorrow or consult your healthcare provider.
              </p>
              <button 
                onClick={() => setShowWarning(false)}
                className="bg-red-700 hover:bg-red-600 text-white px-8 py-3 rounded font-bold"
              >
                I UNDERSTAND
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-4 border-t border-red-900/30 bg-black/50">
        <p className="mono text-red-900/60 text-xs">
          Requested by @Geodesia69 · Built by @clonkbot
        </p>
      </footer>
    </div>
  )
}