'use client'

import { MapPin } from 'lucide-react'

// ─── Exported so page.js can reuse the list ───────────────────────────────────
export const CITIES = [
  { key: 'saoluis',       label: 'São Luís',        state: 'MA' },
  { key: 'saopaulo',      label: 'São Paulo',        state: 'SP' },
  { key: 'rio',           label: 'Rio de Janeiro',   state: 'RJ' },
  { key: 'brasilia',      label: 'Brasília',         state: 'DF' },
  { key: 'fortaleza',     label: 'Fortaleza',        state: 'CE' },
  { key: 'manaus',        label: 'Manaus',           state: 'AM' },
  { key: 'portoalegre',   label: 'Porto Alegre',     state: 'RS' },
  { key: 'recife',        label: 'Recife',           state: 'PE' },
  { key: 'salvador',      label: 'Salvador',         state: 'BA' },
  { key: 'belohorizonte', label: 'Belo Horizonte',   state: 'MG' },
]

export default function CitySelector({ selectedCity, onCityChange, isLoading }) {
  return (
    <div className="space-y-3">
      {/* Section label */}
      <div className="flex items-center gap-2">
        <MapPin className="w-3.5 h-3.5 text-orange-400" />
        <p className="text-white/40 text-xs uppercase tracking-widest font-medium">
          Selecione uma cidade
        </p>
      </div>

      {/* Pill buttons */}
      <div className="flex flex-wrap gap-2">
        {CITIES.map((city) => {
          const isActive = selectedCity === city.key
          return (
            <button
              key={city.key}
              onClick={() => !isLoading && onCityChange(city.key)}
              disabled={isLoading}
              className={`
                px-4 py-2 rounded-full text-sm font-semibold
                transition-all duration-200 border
                disabled:cursor-wait
                ${isActive
                  ? 'bg-orange-500 border-orange-400 text-white shadow-lg shadow-orange-500/25 scale-105'
                  : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white hover:border-white/20 hover:scale-105'
                }
              `}
            >
              {city.label}
              <span className={`ml-1.5 text-xs ${isActive ? 'text-orange-200' : 'text-white/30'}`}>
                {city.state}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
