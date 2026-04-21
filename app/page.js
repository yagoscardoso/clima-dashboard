'use client'

import { useState, useEffect, useCallback } from 'react'
import WeatherCard     from '@/components/WeatherCard'
import TemperatureChart from '@/components/TemperatureChart'
import CitySelector, { CITIES } from '@/components/CitySelector'
import StatsBar        from '@/components/StatsBar'
import { RefreshCw, Cloud } from 'lucide-react'

export default function Home() {
  const [selectedCity, setSelectedCity]  = useState('saoluis')
  const [weatherData,  setWeatherData]   = useState(null)
  const [isLoading,    setIsLoading]     = useState(true)
  const [isRefreshing, setIsRefreshing]  = useState(false)
  const [error,        setError]         = useState(null)
  const [lastUpdated,  setLastUpdated]   = useState(null)

  // ── Fetch helper ────────────────────────────────────────────────────────────
  const fetchWeather = useCallback(async (cityKey, silent = false) => {
    if (!silent) setIsLoading(true)
    else         setIsRefreshing(true)
    setError(null)

    try {
      const res = await fetch(`/api/clima?cidade=${cityKey}`)
      if (!res.ok) {
        const body = await res.json()
        throw new Error(body.error ?? `HTTP ${res.status}`)
      }
      const data = await res.json()
      setWeatherData(data)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  // Fetch on mount and whenever selected city changes
  useEffect(() => {
    fetchWeather(selectedCity)
  }, [selectedCity, fetchWeather])

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => fetchWeather(selectedCity, true), 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [selectedCity, fetchWeather])

  const cityInfo = CITIES.find(c => c.key === selectedCity)

  return (
    <main className="min-h-screen bg-[#080d1a] text-white">

      {/* ── Ambient background ──────────────────────────────────────────── */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-[#080d1a] via-[#0d1424] to-[#080d1a]" />
        <div className="absolute -top-32 left-1/3 w-[600px] h-[600px] bg-blue-700/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-orange-600/8 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-0 w-[300px] h-[300px] bg-teal-700/8 rounded-full blur-[80px]" />
        {/* Subtle grid texture */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* ── Layout container ────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        {/* ── Header ──────────────────────────────────────────────────── */}
        <header className="flex items-start justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Cloud className="w-4 h-4 text-orange-400" />
              <p className="text-white/40 text-xs uppercase tracking-widest font-medium">
                Dashboard Meteorológico
              </p>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Clima<span className="text-orange-400">Brasil</span>
              <span className="ml-2 text-2xl">⚡</span>
            </h1>
            {lastUpdated && (
              <p className="text-white/30 text-xs mt-1.5">
                Atualizado às{' '}
                {lastUpdated.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
          </div>

          {/* Refresh button */}
          <button
            onClick={() => fetchWeather(selectedCity, true)}
            disabled={isLoading || isRefreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all duration-200 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Atualizar
          </button>
        </header>

        {/* ── City selector ────────────────────────────────────────────── */}
        <section className="mb-8">
          <CitySelector
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            isLoading={isLoading}
          />
        </section>

        {/* ── Error banner ─────────────────────────────────────────────── */}
        {error && (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-4 mb-6 flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="text-red-300 font-semibold text-sm">Falha ao buscar dados</p>
              <p className="text-red-400/70 text-xs mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* ── Main grid: WeatherCard + Chart ───────────────────────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-5">
          {/* WeatherCard spans 2 of 5 columns */}
          <div className="lg:col-span-2">
            <WeatherCard
              data={weatherData}
              isLoading={isLoading}
              cityName={cityInfo?.label}
            />
          </div>

          {/* TemperatureChart spans 3 of 5 columns */}
          <div className="lg:col-span-3">
            <TemperatureChart
              hourlyData={weatherData?.hourly}
              isLoading={isLoading}
              cityName={cityInfo?.label}
            />
          </div>
        </section>

        {/* ── Stats bar (4 metric tiles) ───────────────────────────────── */}
        <section className="mb-10">
          <StatsBar data={weatherData} isLoading={isLoading} />
        </section>

        {/* ── Footer ──────────────────────────────────────────────────── */}
        <footer className="text-center text-white/20 text-xs">
          Dados fornecidos por{' '}
          <a
            href="https://open-meteo.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white/50 underline underline-offset-2 transition-colors"
          >
            Open-Meteo
          </a>
          {' '}(fallback) ·{' '}
          <a
            href="https://apitempo.inmet.gov.br"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white/50 underline underline-offset-2 transition-colors"
          >
            INMET
          </a>
          {' '}(principal)
        </footer>
      </div>
    </main>
  )
}
