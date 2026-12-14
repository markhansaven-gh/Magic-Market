import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import SeedRPGData from './data/RPGData___Seed.js';
import { createShopProgress } from './data/shopProgress.js';

const RPGData = SeedRPGData();
const progressStore = createShopProgress(RPGData);
window.RPGData = RPGData;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App RPGData={RPGData} progressStore={progressStore} />
  </StrictMode>,
);
