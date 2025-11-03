import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@src/styles/index.scss';
import App from './App';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorFallback from '@src/pages/ErrorFallback/ErrorFallback';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
