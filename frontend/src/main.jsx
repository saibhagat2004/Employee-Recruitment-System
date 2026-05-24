import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css'
import { GoogleOAuthProvider } from '@react-oauth/google';

import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
       <BrowserRouter>
      <GoogleOAuthProvider clientId="192149123402-dde505u014sh32bi8rblk1feitetq9td.apps.googleusercontent.com">
         <App />  
      </GoogleOAuthProvider>     
    </BrowserRouter>
  
  </React.StrictMode>
);




