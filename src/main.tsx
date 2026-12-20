import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/mobile-frame.css';
import './styles/animations.css';
import './styles/app.css';

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(<App />);
}
