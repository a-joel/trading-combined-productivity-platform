import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { NotificationProvider } from './components/Notification/NotificationContext.jsx'


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      
      {/* 🛑 2. WRAP EVERYTHING INSIDE AUTH PROVIDER */}
        <NotificationProvider>
          <App />
        </NotificationProvider>
    </BrowserRouter>
  </React.StrictMode>,
)