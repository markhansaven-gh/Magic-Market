import './App.css';
import RPGShop from './RPGShop.jsx';

export default function App({ RPGData, progressStore }) {
  return <RPGShop RPGData={RPGData} progressStore={progressStore} />;
}
