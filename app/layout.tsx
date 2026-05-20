import './globals.css'
import type { ReactNode } from 'react'
import NavBar from '../components/NavBar'

export const metadata = {
  title: 'EntropyX',
  description: 'True Random Number Generator — EntropyX'
}

export default function RootLayout({children}:{children:ReactNode}){
  return (
    <html lang="en">
      <body>
        <NavBar />
        <main className="pt-24 min-h-screen px-4">{children}</main>
      </body>
    </html>
  )
}
