import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { IS_EMBEDDED } from './components/useTouch';
import './index.css';

// Lets the game be installed and played offline, except inside another site's page.
// The file only exists in the published build.
if (import.meta.env.PROD && !IS_EMBEDDED && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
