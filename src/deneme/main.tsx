import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/fonts.css'
import '../styles/tokens.css'
import '../styles/global.css'
import { TowerPrototype } from './TowerPrototype.tsx'

// Yön ve font adayları URL'den (?yon=c|a&font=atkinson|source); varsayılan c + atkinson.
const params = new URLSearchParams(window.location.search)
document.documentElement.dataset.yon = params.get('yon') === 'a' ? 'a' : 'c'
document.documentElement.dataset.font = params.get('font') === 'source' ? 'source' : 'atkinson'

const root = document.getElementById('root')
if (!root) throw new Error('#root bulunamadı')

createRoot(root).render(
  <StrictMode>
    <TowerPrototype />
  </StrictMode>,
)
