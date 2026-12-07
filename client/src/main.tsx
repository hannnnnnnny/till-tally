import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './auth/AuthContext.tsx';
import { runtimeConfig } from './config/runtime.ts';
import './index.css';

async function bootstrap(): Promise<void> {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root element #root not found');
  }

  // This guest entry uses only its bundled weekly samples. It has no account
  // session or dependency on the legacy dashboard recording.
  if (
    runtimeConfig.isDemo &&
    ['', '#/', '#/exceptions'].includes(window.location.hash.split('?')[0])
  ) {
    const { WeeklyDemo } = await import('./exceptions/WeeklyDemo');
    createRoot(rootElement).render(
      <StrictMode>
        <WeeklyDemo />
      </StrictMode>,
    );
    return;
  }

  // Demo fetch interception must be in place before the auth provider fires
  // its first session request.
  if (runtimeConfig.isDemo) {
    const { setupDemo } = await import('./demo');
    setupDemo();
  }

  createRoot(rootElement).render(
    <StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </StrictMode>,
  );
}

void bootstrap();
