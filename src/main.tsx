import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/global.css'
import { App } from './App.tsx'
import { applyTheme, readStoredTheme } from './lib/theme.ts'

// Tema ilk boyamadan önce uygulanır; koyudan açığa sıçrama görünmesin.
applyTheme(readStoredTheme())

const root = document.getElementById('root')
if (!root) throw new Error('#root bulunamadı')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
