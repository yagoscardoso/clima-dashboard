'use client'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { Loader2 } from 'lucide-react'

// ─── Custom tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-950/90 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-2.5 shadow-xl">
      <p className="text-white/50 text-xs mb-0.5">{label}</p>
      <p className="text-orange-400 font-extrabold text-xl leading-none">
        {payload[0].value.toFixed(1)}<span className="text-sm ml-0.5">°C</span>
      </p>
    </div>
  )
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────
function ChartSkeleton() {
  return (
    <div className="rounded-2xl shadow-lg bg-white/5 border border-white/10 backdrop-blur-xl p-6 h-72 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-7 h-7 text-orange-400 animate-spin" />
        <p className="text-white/40 text-sm animate-pulse">Carregando histórico...</p>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function TemperatureChart({ hourlyData, isLoading, cityName }) {
  if (isLoading) return <ChartSkeleton />
  if (!hourlyData?.times?.length) return null

  const chartData = hourlyData.times.map((time, i) => ({
    hora:        time,
    temperatura: parseFloat(hourlyData.temperatures[i]?.toFixed(1) ?? 0),
  }))

  const temps   = hourlyData.temperatures.filter(Boolean)
  const minTemp = Math.floor(Math.min(...temps)) - 2
  const maxTemp = Math.ceil(Math.max(...temps))  + 2
  const avgTemp = (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)

  return (
    <div className="rounded-2xl shadow-lg bg-white/5 border border-white/10 backdrop-blur-xl p-6">
      {/* Chart header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-white font-extrabold text-lg leading-tight">
            Variação de Temperatura
          </h3>
          <p className="text-white/40 text-xs mt-0.5">Últimas horas · {cityName}</p>
        </div>
        <div className="text-right">
          <p className="text-white/40 text-xs">Média do período</p>
          <p className="text-orange-400 font-bold text-lg">{avgTemp}°C</p>
        </div>
      </div>

      {/* Recharts */}
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#f97316" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#f97316" stopOpacity={0}    />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 6"
            stroke="rgba(255,255,255,0.05)"
            vertical={false}
          />

          <XAxis
            dataKey="hora"
            tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'inherit' }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />

          <YAxis
            domain={[minTemp, maxTemp]}
            tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'inherit' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}°`}
          />

          {/* Average reference line */}
          <ReferenceLine
            y={parseFloat(avgTemp)}
            stroke="rgba(249,115,22,0.3)"
            strokeDasharray="4 4"
            label={{ value: `méd.`, fill: 'rgba(249,115,22,0.5)', fontSize: 10, dx: -4 }}
          />

          <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }} />

          <Area
            type="monotone"
            dataKey="temperatura"
            stroke="#f97316"
            strokeWidth={2.5}
            fill="url(#tempGradient)"
            dot={false}
            activeDot={{ r: 5, fill: '#fff', stroke: '#f97316', strokeWidth: 2.5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
