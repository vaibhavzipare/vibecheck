import './globals.css'

export const metadata = {
  title: 'VibeCheck AI',
  description: 'AI Image Sentiment Analyzer',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
