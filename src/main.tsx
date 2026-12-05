// Ensure window.fetch has both getter and setter so injected scripts/extensions don't throw TypeError
if (typeof window !== 'undefined') {
  try {
    let activeFetch = window.fetch;
    const ownDesc = Object.getOwnPropertyDescriptor(window, 'fetch');
    const protoDesc =
      typeof Window !== 'undefined' ? Object.getOwnPropertyDescriptor(Window.prototype, 'fetch') : undefined;

    if ((!ownDesc || !ownDesc.set) && (!ownDesc || ownDesc.configurable)) {
      try {
        Object.defineProperty(window, 'fetch', {
          get: () => activeFetch,
          set: (fn) => {
            activeFetch = fn;
          },
          configurable: true,
          enumerable: true,
        });
      } catch {
        // Ignore non-configurable own property
      }
    }

    if (protoDesc && protoDesc.get && !protoDesc.set && protoDesc.configurable && typeof Window !== 'undefined') {
      try {
        Object.defineProperty(Window.prototype, 'fetch', {
          get: () => activeFetch,
          set: (fn) => {
            activeFetch = fn;
          },
          configurable: true,
          enumerable: true,
        });
      } catch {
        // Ignore non-configurable prototype property
      }
    }
  } catch {
    // Ignore descriptor inspection errors
  }
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}
