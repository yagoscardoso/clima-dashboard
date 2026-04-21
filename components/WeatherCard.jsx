'use client'

import { Droplets, Wind, Thermometer, Loader2 } from 'lucide-react'

// ─── Temperature-based theming ────────────────────────────────────────────────
function getTempTheme(temp) {
  if (temp === null || temp === undefined) {
    return {
      gradient: 'from-slate-800/60 to-slate-700/40',
      border:   'border-slate-600/30',
      accent:   'text-slate-300',
      badge:    'bg-slate-500/20 text-slate-300',
      glow:     '',
      label:    'Sem dados',
    }
  }
  if (temp < 15) return {
    gradient: 'from-blue-900/60 to-cyan-900/40',
    border:   'border-blue-500/30',
    accent:   'text-blue-300',
    badge:    'bg-blue-500/20 text-blue-200',
    glow:     'shadow-blue-500/20',
    label:    'Frio',
  }
  if (temp < 25) return {
    gradient: 'from-emerald-900/60 to-teal-900/40',
    border:   'border-emerald-500/30',
    accent:   'text-emerald-300',
    badge:    'bg-emerald-500/20 text-emerald-200',
    glow:     'shadow-emerald-500/20',
    label:    'Agradável',
  }
  if (temp <= 35) return {
    gradient: 'from-orange-900/60 to-amber-900/40',
    border:   'border-orange-500/30',
    accent:   'text-orange-300',
    badge:    'bg-orange-500/20 text-orange-200',
    glow:     'shadow-orange-500/20',
    label:    'Quente',
  }
  return {
    gradient: 'from-red-900/60 to-rose-900/40',
    border:   'border-red-500/30',
    accent:   'text-red-300',
    badge:    'bg-red-500/20 text-red-200',
    glow:     'shadow-red-500/20',
    label:    'Muito quente',
  }
}

// ─── WMO weather code → emoji + description ──────────────────────────────────
function getWeatherIcon(code) {
  if (code === 0)          return { icon: '☀️',  label: 'Céu limpo' }
  if (code <= 2)           return { icon: '⛅',  label: 'Parcialmente nublado' }
  if (code === 3)          return { icon: '☁️',  label: 'Nublado' }
  if (code <= 48)          return { icon: '🌫️', label: 'Névoa' }
  if (code <= 57)          return { icon: '🌦️', label: 'Garoa' }
  if (code <= 67)          return { icon: '🌧️', label: 'Chuva' }
  if (code <= 77)          return { icon: '❄️',  label: 'Neve' }
  if (code <= 82)          return { icon: '🌦️', label: 'Pancadas' }
  if (code <= 99)          return { icon: '⛈️',  label: 'Trovoada' }
  return                          { icon: '🌡️', label: 'Indefinido' }
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <div className="rounded-2xl shadow-lg bg-white/5 border border-white/10 backdrop-blur-xl p-6">
      <div className="flex items-center justify-center h-56">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
          <p className="text-white/40 text-sm animate-pulse">Buscando dados...</p>
        </div>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function WeatherCard({ data, isLoading, cityName }) {
  if (isLoading) return <LoadingSkeleton />
  if (!data)     return null

  const { temperature, feelsLike, humidity, windSpeed, weatherCode } = data.current
  const theme   = getTempTheme(temperature)
  const weather = getWeatherIcon(weatherCode ?? 0)

  return (
    <div
      className={`
        rounded-2xl shadow-lg border backdrop-blur-xl
        bg-gradient-to-br ${theme.gradient} ${theme.border}
        p-6 transition-all duration-700 ease-in-out
        shadow-2xl ${theme.glow}
      `}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <span
            className={`inline-block text-xs font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full mb-2 ${theme.badge}`}
          >
            {theme.label}
          </span>
          <h2 className="text-white text-xl font-extrabold leading-tight">
            {cityName ?? data.city}
          </h2>
          <p className="text-white/40 text-xs mt-0.5">{data.state} · {data.source}</p>
        </div>
        <div className="text-right">
          <span className="text-4xl leading-none">{weather.icon}</span>
          <p className="text-white/40 text-xs mt-1">{weather.label}</p>
        </div>
      </div>

      {/* Big temperature number */}
      <div className="flex items-start gap-1 mb-1">
        <Thermometer className={`w-5 h-5 mt-3 ${theme.accent}`} />
        <div className="flex items-start">
          <span className={`text-8xl font-black leading-none ${theme.accent}`}>
            {Math.round(temperature)}
          </span>
          <span className="text-white/50 text-3xl mt-3">°C</span>
        </div>
      </div>

      {feelsLike !== undefined && (
        <p className="text-white/40 text-xs mb-5 ml-6">
          Sensação térmica: {Math.round(feelsLike)}°C
        </p>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="bg-white/8 rounded-xl p-3 flex items-center gap-2.5 border border-white/10">
          <Droplets className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <div>
            <p className="text-white/40 text-xs leading-none mb-0.5">Umidade</p>
            <p className="text-white font-bold text-base leading-none">{humidity}%</p>
          </div>
        </div>
        <div className="bg-white/8 rounded-xl p-3 flex items-center gap-2.5 border border-white/10">
          <Wind className="w-4 h-4 text-teal-400 flex-shrink-0" />
          <div>
            <p className="text-white/40 text-xs leading-none mb-0.5">Vento</p>
            <p className="text-white font-bold text-base leading-none">
              {Math.round(windSpeed)} <span className="text-xs font-normal opacity-60">km/h</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
