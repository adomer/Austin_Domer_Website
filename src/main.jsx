import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/tilt-neon/latin-400.css'
import '@fontsource/chakra-petch/latin-500.css'
import '@fontsource/chakra-petch/latin-600.css'
import './styles/base.css'
import './styles/city.css'
import './styles/pass.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
