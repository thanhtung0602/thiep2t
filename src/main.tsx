import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

declare global {
  interface Window {
    __THIEP2T_BOOTED__?: boolean;
  }
}

window.__THIEP2T_BOOTED__ = true;

// Clean temporary cache-buster param `_v` from URL bar after stale-asset recovery
try {
  const currentUrl = new URL(window.location.href);
  if (currentUrl.searchParams.has('_v')) {
    currentUrl.searchParams.delete('_v');
    window.history.replaceState({}, '', currentUrl.pathname + currentUrl.search + currentUrl.hash);
  }
} catch {
  // Ignore URL cleanup errors
}

// Official Vite handler: auto-recover AT MOST ONCE per 60s when a lazy-loaded route chunk
// becomes stale right after a deploy (never clear the cooldown key on boot to prevent reload loops!)
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const key = 'thiep2t_chunk_reload_ts';
    const last = Number(sessionStorage.getItem(key) || '0');
    if (Date.now() - last < 60000) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch {
    // If sessionStorage is blocked, do NOT auto-reload blindly
    return;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('_v', String(Date.now()));
  window.location.replace(url.toString());
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
