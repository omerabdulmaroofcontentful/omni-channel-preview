import React from 'react';
import { createRoot } from 'react-dom/client';
import { SDKProvider } from '@contentful/react-apps-toolkit';
import App from './App';

const root = createRoot(document.getElementById('root')!);

root.render(
  <React.StrictMode>
    <SDKProvider>
      <App />
    </SDKProvider>
  </React.StrictMode>
);
