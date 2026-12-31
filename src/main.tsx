import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Lets the game be installed and played offline. The file only exists in the published build.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
