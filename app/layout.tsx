import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ITSM Workflow Automator',
  description: 'Automated IT Service Management workflow system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
