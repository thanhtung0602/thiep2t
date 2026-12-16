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

// Clear recovery cooldowns once the app boots cleanly so future deploys can auto-recover
try {
  sessionStorage.removeItem('thiep2t_asset_reload_ts');
  sessionStorage.removeItem('thiep2t_chunk_reload_ts');
} catch {
  // Ignore storage restrictions
}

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

// Official Vite handler: auto-recover once when a lazy-loaded route chunk becomes stale right after a deploy
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const key = 'thiep2t_chunk_reload_ts';
    const last = Number(sessionStorage.getItem(key) || '0');
    if (Date.now() - last < 15000) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch {
    // Ignore storage restrictions
  }
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
