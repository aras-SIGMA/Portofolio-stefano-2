import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './Router';
import { AuthProvider } from './auth';

createRoot(document.getElementById('app')!).render(
    <StrictMode>
        <AuthProvider>
            <App />
        </AuthProvider>
    </StrictMode>,
);
