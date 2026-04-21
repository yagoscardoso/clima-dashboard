'use client'

import { Loader2 } from 'lucide-react'

const STAT_ITEMS = [
  { key: 'temperature', label: 'Temperatura',    unit: '°C',   icon: '🌡️' },
  { key: 'feelsLike',   label: 'Sensação',        unit: '°C',   icon: '🤔' },
  { key: 'humidity',    label: 'Umidade',         unit: '%',    icon: '💧' },
  { key: 'windSpeed',   label: 'Vento',           unit: ' km/h', icon: '🌬️' },
]

export default function StatsBar({ data, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STAT_ITEMS.map((item) => (
          <div
            key={item.key}
            className="rounded-2xl shadow-lg bg-white/5 border border-white/10 p-4 animate-pulse h-20"
          />
        ))}
      </div>
    )
  }

  if (!data) return null

  const current = data.current

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {STAT_ITEMS.map(({ key, label, unit, icon }) => (
        <div
          key={key}
          className="rounded-2xl shadow-lg bg-white/5 border border-white/10 backdrop-blur-xl p-4 hover:bg-white/8 transition-colors duration-200"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/40 text-xs uppercase tracking-wide font-medium">{label}</span>
            <span className="text-lg leading-none">{icon}</span>
          </div>
          <p className="text-white font-extrabold text-2xl leading-none">
            {typeof current[key] === 'number'
              ? Math.round(current[key])
              : '—'}
            <span className="text-sm font-normal text-white/40 ml-0.5">{unit}</span>
          </p>
        </div>
      ))}
    </div>
  )
}
