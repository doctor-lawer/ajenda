import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import SyncBar from './SyncBar';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SyncBar />
    <App />
  </React.StrictMode>
);
