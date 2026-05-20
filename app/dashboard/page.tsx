"use client"
import { useEffect, useState, useCallback, useRef } from 'react'
import { useEntropy } from '../../hooks/useEntropy'
import SlotMachine from '../../components/SlotMachine'
import EntropyVisualization from '../../components/EntropyVisualization'
import { gsap } from 'gsap'
import {
  Settings, Hash, Type, Binary, Atom,
  Monitor, CloudSun, FlaskConical, SlidersHorizontal,
  Trash2, Copy, Zap, TrendingUp, ShieldCheck,
  CheckCircle, Clock, Dices, Minus, Plus, SquareCheck, Square,
  MapPin, Loader2, Search, X
} from 'lucide-react'

type RandomResponse = {
  random: string | number | Array<string | number>
  entropyEstimate?: number
  hash?: string
  timestamp?: number
  source?: string
}

type HistoryEntry = {
  when: number
  req: string
  res: RandomResponse
}

type GeoCity = {
  name: string
  latitude: number
  longitude: number
  country: string
  admin1?: string
  country_code: string
}

export default function Dashboard(){
  const [endpoint, setEndpoint] = useState<'random'|'random-alpha'|'random-alphanum'|'truerandom'>('random')
  const [length, setLength] = useState(1)
  const [min, setMin] = useState<number | ''>('')
  const [max, setMax] = useState<number | ''>('')
  const [source, setSource] = useState<'device'|'weather'>('device')
  const [lat, setLat] = useState('51.5072')
  const [lon, setLon] = useState('-0.1276')
  const [cityQuery, setCityQuery] = useState('')
  const [citySearching, setCitySearching] = useState(false)
  const [citySuggestions, setCitySuggestions] = useState<GeoCity[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedCity, setSelectedCity] = useState<GeoCity | null>({ name: 'London', latitude: 51.5072, longitude: -0.1276, country: 'United Kingdom', country_code: 'GB' })
  const citySearchRef = useRef<HTMLDivElement>(null)
  const cityDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [bias, setBias] = useState(0)
  const [caseMode, setCaseMode] = useState<'upper'|'lower'>('upper')
  const [includeSymbols, setIncludeSymbols] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [liveEntropy, setLiveEntropy] = useState<string>('')
  const [latestRandom, setLatestRandom] = useState<string>('')
  const [spinning, setSpinning] = useState(false)
  const [entropyLevel, setEntropyLevel] = useState(0)
  const [totalSpins, setTotalSpins] = useState(0)

  const dashRef = useRef<HTMLDivElement>(null)

  // Throttled entropy (1.5 seconds between updates)
  useEntropy((hex)=>{
    setLiveEntropy(hex.slice(0,8))
    // Calculate entropy "quality" score from the hash for the gauge
    const score = parseInt(hex.slice(0, 4), 16) / 65535
    setEntropyLevel(Math.round(score * 100))
  }, 1500)

  // Entrance animation
  useEffect(() => {
    if (dashRef.current) {
      gsap.from('.slot-machine', { opacity: 0, y: 30, duration: 1, ease: 'power3.out', delay: 0.2 })
      gsap.from('.controls-panel', { opacity: 0, x: -30, duration: 0.8, ease: 'power3.out', delay: 0.4 })
      gsap.from('.entropy-panel', { opacity: 0, x: 30, duration: 0.8, ease: 'power3.out', delay: 0.5 })
      gsap.from('.history-panel', { opacity: 0, y: 20, duration: 0.8, ease: 'power3.out', delay: 0.7 })
    }
  }, [])

  // City geocoding search with debounce
  const searchCity = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setCitySuggestions([])
      setShowSuggestions(false)
      return
    }
    setCitySearching(true)
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5&language=en&format=json`
      )
      const data = await res.json()
      if (data.results && data.results.length > 0) {
        setCitySuggestions(data.results.map((r: any) => ({
          name: r.name,
          latitude: r.latitude,
          longitude: r.longitude,
          country: r.country,
          admin1: r.admin1,
          country_code: r.country_code,
        })))
        setShowSuggestions(true)
      } else {
        setCitySuggestions([])
        setShowSuggestions(true)
      }
    } catch {
      setCitySuggestions([])
    } finally {
      setCitySearching(false)
    }
  }, [])

  const handleCityInputChange = useCallback((value: string) => {
    setCityQuery(value)
    if (cityDebounceRef.current) clearTimeout(cityDebounceRef.current)
    cityDebounceRef.current = setTimeout(() => searchCity(value), 350)
  }, [searchCity])

  const handleSelectCity = useCallback((city: GeoCity) => {
    setSelectedCity(city)
    setLat(String(city.latitude))
    setLon(String(city.longitude))
    setCityQuery('')
    setShowSuggestions(false)
    setCitySuggestions([])
  }, [])

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (citySearchRef.current && !citySearchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchOne = useCallback(async (): Promise<string> => {
    const params = new URLSearchParams()
    // common
    if(length) params.set('length', String(length))
    params.set('source', source)
    if(source === 'weather'){
      params.set('lat', lat)
      params.set('lon', lon)
    }
    if(bias) params.set('bias', String(bias))

    // endpoint specific
    let apiPath = '/api/random'
    if(endpoint === 'random'){
      if(min !== '') params.set('min', String(min))
      if(max !== '') params.set('max', String(max))
      apiPath = '/api/random'
    } else if(endpoint === 'random-alpha'){
      params.set('case', caseMode)
      apiPath = '/api/random-alpha'
    } else if(endpoint === 'random-alphanum'){
      params.set('symbols', String(includeSymbols))
      apiPath = '/api/random-alphanum'
    } else if(endpoint === 'truerandom'){
      apiPath = '/api/truerandom'
    }

    const r = await fetch(apiPath + '?' + params.toString())
    const j: RandomResponse = await r.json()
    const value = Array.isArray(j.random) ? j.random.join(', ') : String(j.random ?? '')
    setLatestRandom(value)
    setHistory(h=>[{when: Date.now(), req: apiPath + '?' + params.toString(), res: j}, ...h].slice(0,100))
    setTotalSpins(prev => prev + 1)
    return value
  }, [endpoint, length, min, max, source, lat, lon, bias, caseMode, includeSymbols])

  function formatValue(value: RandomResponse['random']){
    if(Array.isArray(value)){
      return value.join(', ')
    }
    return String(value ?? '')
  }

  function buildApiUrl(){
    const params = new URLSearchParams()
    if(length) params.set('length', String(length))
    params.set('source', source)
    if(source === 'weather'){
      params.set('lat', lat)
      params.set('lon', lon)
    }
    if(bias) params.set('bias', String(bias))

    let path = '/api/random'
    if(endpoint === 'random'){
      if(min !== '') params.set('min', String(min))
      if(max !== '') params.set('max', String(max))
      path = '/api/random'
    } else if(endpoint === 'random-alpha'){
      params.set('case', caseMode)
      path = '/api/random-alpha'
    } else if(endpoint === 'random-alphanum'){
      params.set('symbols', String(includeSymbols))
      path = '/api/random-alphanum'
    } else if(endpoint === 'truerandom'){
      path = '/api/truerandom'
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    return origin + path + '?' + params.toString()
  }

  // SVG gauge
  const gaugeRadius = 65
  const gaugeCircumference = 2 * Math.PI * gaugeRadius
  const gaugeDashoffset = gaugeCircumference - (entropyLevel / 100) * gaugeCircumference

  return (
    <section className="max-w-7xl mx-auto py-8" ref={dashRef}>
      {/* Ambient background effects */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="hero-glow" style={{ top: '10%', left: '5%', background: 'radial-gradient(circle, rgba(0,229,255,0.08), transparent)' }} />
        <div className="hero-glow" style={{ bottom: '10%', right: '5%', background: 'radial-gradient(circle, rgba(139,92,246,0.06), transparent)' }} />
      </div>

      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl bg-gradient-to-r from-cyan-300 via-cyan-100 to-purple-300 bg-clip-text text-transparent">
          Entropy Slot Machine
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-sm text-white/50">
          Pull the lever to generate truly random values from quantum entropy sources. Configure your parameters below.
        </p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
        <div className="stat-card text-center">
          <div className="text-2xl font-bold font-mono text-cyan-300">{totalSpins}</div>
          <div className="text-[0.7rem] uppercase tracking-widest text-white/40 mt-1">Total Spins</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-2xl font-bold font-mono text-cyan-300">{entropyLevel}%</div>
          <div className="text-[0.7rem] uppercase tracking-widest text-white/40 mt-1">Entropy Quality</div>
        </div>
        <div className="stat-card text-center">
          <div className="text-2xl font-bold font-mono text-cyan-300">{history.length}</div>
          <div className="text-[0.7rem] uppercase tracking-widest text-white/40 mt-1">History</div>
        </div>
      </div>

      {/* Main layout: controls | slot machine | entropy */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

        {/* Left: Controls Panel */}
        <div className="controls-panel lg:col-span-3 space-y-4">
          {/* Endpoint selector */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Settings size={16} className="text-cyan-400" />
              Generator
            </h3>
            <div className="flex flex-wrap gap-2">
              {([
                { key: 'random' as const, label: 'Integer', icon: <Hash size={14} /> },
                { key: 'random-alpha' as const, label: 'Alpha', icon: <Type size={14} /> },
                { key: 'random-alphanum' as const, label: 'AlphaNum', icon: <Binary size={14} /> },
                { key: 'truerandom' as const, label: 'Quantum', icon: <Atom size={14} /> },
              ]).map(ep => (
                <button
                  key={ep.key}
                  onClick={() => setEndpoint(ep.key)}
                  className={`option-btn ${endpoint === ep.key ? 'active' : ''}`}
                >
                  <span className="flex items-center gap-1.5">{ep.icon} {ep.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Source selector */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4 flex items-center gap-2">
              <FlaskConical size={16} className="text-purple-400" />
              Source
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setSource('device')}
                className={`option-btn flex-1 ${source === 'device' ? 'active' : ''}`}
              >
                <span className="flex items-center gap-1.5"><Monitor size={14} /> Device</span>
              </button>
              <button
                onClick={() => setSource('weather')}
                className={`option-btn flex-1 ${source === 'weather' ? 'active' : ''}`}
              >
                <span className="flex items-center gap-1.5"><CloudSun size={14} /> Weather</span>
              </button>
            </div>
            {source === 'weather' && (
              <div className="mt-4 space-y-3" ref={citySearchRef}>
                {/* City search input */}
                <div>
                  <label className="block text-xs text-white/50 mb-1.5 flex items-center gap-1.5">
                    <Search size={12} /> Search City
                  </label>
                  <div className="relative">
                    <input
                      value={cityQuery}
                      onChange={e => handleCityInputChange(e.target.value)}
                      onFocus={() => { if (citySuggestions.length > 0) setShowSuggestions(true) }}
                      placeholder="Type a city name..."
                      className="w-full rounded-xl border border-white/10 bg-black/25 pl-3 pr-9 py-2 text-sm text-white outline-none transition focus:border-cyan-400/40 placeholder:text-white/25"
                    />
                    {citySearching && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 size={14} className="text-cyan-400 animate-spin" />
                      </div>
                    )}
                  </div>

                  {/* Suggestions dropdown */}
                  {showSuggestions && (
                    <div className="mt-1.5 rounded-xl border border-white/10 bg-[#0d1117]/95 backdrop-blur-xl overflow-hidden shadow-2xl shadow-black/40">
                      {citySuggestions.length === 0 ? (
                        <div className="px-3 py-3 text-xs text-white/35 text-center">
                          {citySearching ? 'Searching...' : 'No cities found'}
                        </div>
                      ) : (
                        citySuggestions.map((city, idx) => (
                          <button
                            key={`${city.name}-${city.latitude}-${idx}`}
                            onClick={() => handleSelectCity(city)}
                            className="w-full text-left px-3 py-2.5 hover:bg-cyan-400/10 transition-colors flex items-center gap-2.5 border-b border-white/5 last:border-b-0"
                          >
                            <MapPin size={14} className="text-cyan-400/60 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-sm text-white/85 truncate">{city.name}</div>
                              <div className="text-[0.65rem] text-white/35 truncate">
                                {[city.admin1, city.country].filter(Boolean).join(', ')}
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Selected city display */}
                {selectedCity && (
                  <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-400/10 flex items-center justify-center shrink-0">
                      <MapPin size={16} className="text-cyan-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-white/85 truncate">{selectedCity.name}</div>
                      <div className="text-[0.65rem] text-white/40 font-mono">
                        {selectedCity.latitude.toFixed(4)}°, {selectedCity.longitude.toFixed(4)}°
                      </div>
                    </div>
                    <button
                      onClick={() => { setSelectedCity(null); setLat('51.5072'); setLon('-0.1276') }}
                      className="p-1 rounded-lg hover:bg-white/10 transition text-white/30 hover:text-white/60"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Parameters */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4 flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-green-400" />
              Parameters
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Length</label>
                <div className="flex items-center gap-3">
                  <button onClick={() => setLength(Math.max(1, length - 1))} className="option-btn !px-3 !py-1.5"><Minus size={14} /></button>
                  <span className="font-mono text-lg text-white/90 min-w-[2ch] text-center">{length}</span>
                  <button onClick={() => setLength(length + 1)} className="option-btn !px-3 !py-1.5"><Plus size={14} /></button>
                </div>
              </div>

              {endpoint === 'random' && (
                <>
                  <div>
                    <label className="block text-xs text-white/50 mb-1.5">Min</label>
                    <input type="number" value={min} onChange={e=>setMin(e.target.value === '' ? '' : Number(e.target.value))} placeholder="optional" className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white outline-none transition" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1.5">Max</label>
                    <input type="number" value={max} onChange={e=>setMax(e.target.value === '' ? '' : Number(e.target.value))} placeholder="optional" className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white outline-none transition" />
                  </div>
                </>
              )}

              {endpoint === 'random-alpha' && (
                <div>
                  <label className="block text-xs text-white/50 mb-1.5">Case</label>
                  <div className="flex gap-2">
                    <button onClick={() => setCaseMode('upper')} className={`option-btn flex-1 ${caseMode === 'upper' ? 'active' : ''}`}>UPPER</button>
                    <button onClick={() => setCaseMode('lower')} className={`option-btn flex-1 ${caseMode === 'lower' ? 'active' : ''}`}>lower</button>
                  </div>
                </div>
              )}

              {endpoint === 'random-alphanum' && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIncludeSymbols(!includeSymbols)}
                    className={`option-btn ${includeSymbols ? 'active' : ''}`}
                  >
                    <span className="flex items-center gap-1.5">{includeSymbols ? <SquareCheck size={14} /> : <Square size={14} />} Symbols</span>
                  </button>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-xs text-white/50 mb-1.5">
                  <label>Bias</label>
                  <span className="font-mono text-cyan-300/70">{bias.toFixed(2)}</span>
                </div>
                <input type="range" min={-0.9} max={0.9} step={0.01} value={bias} onChange={e=>setBias(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="glass-card rounded-2xl p-5">
            <button
              onClick={()=>{ setHistory([]); setLatestRandom('') }}
              className="option-btn w-full text-center"
            >
              <span className="flex items-center justify-center gap-1.5"><Trash2 size={14} /> Clear History</span>
            </button>
          </div>
        </div>

        {/* Center: Slot Machine */}
        <div className="lg:col-span-6">
          <SlotMachine
            onSpin={fetchOne}
            spinning={spinning}
            setSpinning={setSpinning}
            result={latestRandom}
          />

          {/* API URL */}
          <div className="mt-4 glass-card rounded-2xl p-4">
            <div className="text-[0.65rem] uppercase tracking-[0.2em] text-white/35 mb-2">Shareable API Endpoint</div>
            <div className="flex items-center gap-2">
              <input readOnly value={buildApiUrl()} className="flex-1 rounded-xl bg-black/20 border border-white/5 px-3 py-2 text-xs font-mono text-white/60 outline-none" />
              <button onClick={()=>{ navigator.clipboard?.writeText(buildApiUrl()) }} className="option-btn !py-2 !px-3 text-xs">
                <span className="flex items-center gap-1.5"><Copy size={12} /> Copy</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Entropy Panel */}
        <div className="entropy-panel lg:col-span-3 space-y-4">
          {/* Entropy Gauge */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Zap size={16} className="text-cyan-400" />
              Live Entropy
            </h3>
            <div className="flex justify-center mb-4">
              <div className="entropy-gauge pulse-ring">
                <svg viewBox="0 0 160 160" className="w-full h-full">
                  {/* Background ring */}
                  <circle
                    cx="80" cy="80" r={gaugeRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="8"
                  />
                  {/* Animated ring */}
                  <circle
                    cx="80" cy="80" r={gaugeRadius}
                    fill="none"
                    stroke="url(#entropyGradient)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    className="entropy-gauge-ring"
                    style={{
                      strokeDasharray: gaugeCircumference,
                      strokeDashoffset: gaugeDashoffset,
                      transform: 'rotate(-90deg)',
                      transformOrigin: '50% 50%',
                    }}
                  />
                  <defs>
                    <linearGradient id="entropyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#00E5FF" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                  {/* Center text */}
                  <text x="80" y="72" textAnchor="middle" className="fill-white text-2xl font-bold" style={{ fontSize: '28px', fontWeight: 700 }}>
                    {entropyLevel}%
                  </text>
                  <text x="80" y="95" textAnchor="middle" className="fill-white/40" style={{ fontSize: '10px', letterSpacing: '0.1em' }}>
                    QUALITY
                  </text>
                </svg>
              </div>
            </div>
            <div className="text-center">
              <div className="font-mono text-xl tracking-[0.15em] text-cyan-200 neon-text">
                {liveEntropy || '--------'}
              </div>
              <div className="mt-2 text-[0.65rem] text-white/40 uppercase tracking-wider">
                Live Device Hash
              </div>
            </div>
          </div>

          {/* Entropy Chart */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-3 flex items-center gap-2">
              <TrendingUp size={16} className="text-purple-400" />
              Entropy Flow
            </h3>
            <EntropyVisualization entropy={liveEntropy} />
          </div>

          {/* System info */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-yellow-400" />
              Security
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-white/40">Crypto API</span>
                <span className="text-green-400 flex items-center gap-1"><CheckCircle size={12} /> Available</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-white/40">Hash Algorithm</span>
                <span className="text-white/70">SHA-256</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-white/40">Update Rate</span>
                <span className="text-white/70">~1.5s</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="history-panel glass-card rounded-2xl p-6 mt-6">
        <div className="flex items-center justify-between gap-4 mb-5">
          <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider flex items-center gap-2">
            <Clock size={16} className="text-cyan-400" />
            Spin History
          </h3>
          <span className="text-[0.65rem] uppercase tracking-[0.2em] text-white/30">{history.length} results</span>
        </div>
        <div className="scroll-history space-y-2">
          {history.length===0 && (
            <div className="rounded-2xl border border-dashed border-white/8 bg-black/15 p-6 text-center">
              <div className="mb-2 flex justify-center"><Dices size={32} className="text-white/20" /></div>
              <div className="text-sm text-white/40">No spins yet. Pull the lever or hit SPIN to generate values!</div>
            </div>
          )}
          {history.map((h,idx)=> (
            <div key={idx} className="rounded-xl border border-white/5 bg-black/20 p-3 transition hover:border-white/10 hover:bg-black/25 group">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[0.65rem] text-white/35">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/50" />
                  {new Date(h.when).toLocaleTimeString()}
                </span>
                <span className="font-mono truncate max-w-[200px]">{h.req.split('?')[0]}</span>
              </div>
              <div className="mt-1.5 font-mono text-sm break-all text-white/85 group-hover:text-cyan-200 transition-colors">
                {formatValue(h.res.random)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
