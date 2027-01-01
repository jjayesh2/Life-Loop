import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './theme.css'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)

window.addEventListener('pointermove', (e) => {
  document.body.style.setProperty('--x', `${e.clientX}px`)
  document.body.style.setProperty('--y', `${e.clientY}px`)
})
