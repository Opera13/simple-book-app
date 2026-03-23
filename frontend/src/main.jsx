import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './App.css';   // ← добавить эту строку, если её нет

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);