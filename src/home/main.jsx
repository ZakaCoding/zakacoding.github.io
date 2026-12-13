import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/geist-mono';
import './home.css';
import { HomePage } from './HomePage.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HomePage />
  </React.StrictMode>,
);
