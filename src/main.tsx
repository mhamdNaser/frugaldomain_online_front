import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import { App } from './App.tsx'
import { resolveRoute } from './routes.ts'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <App route={resolveRoute(window.location.pathname)} />
  </StrictMode>
)

// Prerendered pages already contain markup; the dev server serves an empty shell.
if (container.hasChildNodes()) hydrateRoot(container, app)
else createRoot(container).render(app)
