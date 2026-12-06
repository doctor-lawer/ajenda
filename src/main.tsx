import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && window.location.protocol !== 'file:') {
  if (import.meta.env.DEV && 'serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => {
        reg.unregister().catch(() => {});
      });
    });
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.forEach((k) => {
          caches.delete(k).catch(() => {});
        });
      });
    }
  } else {
    registerSW({immediate: true});
  }
}

createRoot(document.getElementById('root')!).render(<App />);
