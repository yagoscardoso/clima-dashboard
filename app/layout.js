import { Syne, DM_Sans } from 'next/font/google'
import './globals.css'

// ── Font definitions ──────────────────────────────────────────────────────────
const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-dm',
  display: 'swap',
})

// ── Metadata ──────────────────────────────────────────────────────────────────
export const metadata = {
  title:       'ClimaBrasil — Dashboard Meteorológico',
  description: 'Dashboard meteorológico em tempo real com dados do INMET e Open-Meteo',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${syne.variable} ${dmSans.variable}`}>
      <body className="font-dm antialiased">
        {children}
      </body>
    </html>
  )
}
