import { NextResponse } from 'next/server'

// ─── City registry ──────────────────────────────────────────────────────────
// Add more cities here as needed. 'station' is the INMET code if you have a token.
const CITIES = {
  saoluis:      { name: 'São Luís',        state: 'MA', lat: -2.5387,   lon: -44.2825, station: 'A203' },
  saopaulo:     { name: 'São Paulo',        state: 'SP', lat: -23.5505,  lon: -46.6333, station: 'A701' },
  rio:          { name: 'Rio de Janeiro',   state: 'RJ', lat: -22.9068,  lon: -43.1729, station: 'A621' },
  brasilia:     { name: 'Brasília',         state: 'DF', lat: -15.8267,  lon: -47.9218, station: 'A001' },
  fortaleza:    { name: 'Fortaleza',        state: 'CE', lat: -3.7172,   lon: -38.5433, station: 'A305' },
  manaus:       { name: 'Manaus',           state: 'AM', lat: -3.1190,   lon: -60.0217, station: 'A101' },
  portoalegre:  { name: 'Porto Alegre',     state: 'RS', lat: -30.0346,  lon: -51.2177, station: 'A801' },
  recife:       { name: 'Recife',           state: 'PE', lat: -8.0539,   lon: -34.8811, station: 'A401' },
  salvador:     { name: 'Salvador',         state: 'BA', lat: -12.9722,  lon: -38.5014, station: 'A421' },
  belohorizonte:{ name: 'Belo Horizonte',   state: 'MG', lat: -19.9208,  lon: -43.9378, station: 'A521' },
}

// ─── INMET (requires INMET_TOKEN in .env.local) ──────────────────────────────
async function fetchINMET(station) {
  if (!process.env.INMET_TOKEN) throw new Error('INMET_TOKEN not configured')

  const res = await fetch(
    `https://apitempo.inmet.gov.br/estacao/dados/${station}`,
    {
      headers: { Authorization: process.env.INMET_TOKEN },
      next: { revalidate: 300 },
    }
  )
  if (!res.ok) throw new Error(`INMET responded ${res.status}`)

  const raw = await res.json()
  // INMET returns an array; last item is most recent
  const latest = raw[raw.length - 1]

  // Build the same shape as Open-Meteo response
  const recentItems = raw.slice(-12) // last 12 readings

  return {
    source: 'INMET',
    current: {
      temperature:  parseFloat(latest.TEM_INS  ?? latest.TEMP_MAX ?? 0),
      feelsLike:    parseFloat(latest.TEM_INS  ?? 0), // INMET doesn't provide feels-like
      humidity:     parseFloat(latest.UMD_INS  ?? 0),
      windSpeed:    parseFloat(latest.VEN_VEL  ?? 0),
      weatherCode:  0,
    },
    hourly: {
      times:        recentItems.map(d => d.HR_MEDICAO?.slice(0, 5) ?? d.DT_MEDICAO),
      temperatures: recentItems.map(d => parseFloat(d.TEM_INS ?? 0)),
    },
  }
}

// ─── Open-Meteo (free fallback — no token required) ──────────────────────────
async function fetchOpenMeteo(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,apparent_temperature` +
    `&hourly=temperature_2m` +
    `&timezone=auto` +
    `&forecast_days=1`

  const res = await fetch(url, { next: { revalidate: 300 } })
  if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`)

  const data = await res.json()
  const c    = data.current

  // Show the last 12 completed hours (up to current hour)
  const nowHour  = new Date().getHours()
  const start    = Math.max(0, nowHour - 11)

  return {
    source: 'Open-Meteo',
    current: {
      temperature:  c.temperature_2m,
      feelsLike:    c.apparent_temperature,
      humidity:     c.relative_humidity_2m,
      windSpeed:    c.wind_speed_10m,
      weatherCode:  c.weather_code,
    },
    hourly: {
      times:        data.hourly.time
                      .slice(start, nowHour + 1)
                      .map(t => `${String(new Date(t).getHours()).padStart(2, '0')}:00`),
      temperatures: data.hourly.temperature_2m.slice(start, nowHour + 1),
    },
  }
}

// ─── Route handler ────────────────────────────────────────────────────────────
export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const cityKey = (searchParams.get('cidade') ?? 'saoluis').toLowerCase()

  const city = CITIES[cityKey]
  if (!city) {
    return NextResponse.json(
      { error: `Cidade "${cityKey}" não encontrada` },
      { status: 404 }
    )
  }

  try {
    // 1. Try INMET if token present
    if (process.env.INMET_TOKEN) {
      try {
        const payload = await fetchINMET(city.station)
        return NextResponse.json({ city: city.name, state: city.state, ...payload })
      } catch (inmetErr) {
        console.warn('[INMET] Falhou — usando Open-Meteo como fallback:', inmetErr.message)
      }
    }

    // 2. Fallback to Open-Meteo
    const payload = await fetchOpenMeteo(city.lat, city.lon)
    return NextResponse.json({ city: city.name, state: city.state, ...payload })

  } catch (err) {
    console.error('[/api/clima]', err)
    return NextResponse.json(
      { error: 'Falha ao buscar dados meteorológicos', details: err.message },
      { status: 500 }
    )
  }
}
