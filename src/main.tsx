// Ensure window.fetch has both getter and setter so injected scripts don't throw TypeError
if (typeof window !== 'undefined') {
  try {
    let activeFetch = window.fetch;
    const desc =
      Object.getOwnPropertyDescriptor(window, 'fetch') ||
      (typeof Window !== 'undefined' && Object.getOwnPropertyDescriptor(Window.prototype, 'fetch'));
    if (!desc || !desc.set || !desc.writable) {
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
        if (typeof Window !== 'undefined' && Window.prototype) {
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
            // Ignore non-configurable fetch environments
          }
        }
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
