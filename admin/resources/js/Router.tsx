import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Projects } from './pages/Projects';
import { Skills } from './pages/Skills';
import { Certifications } from './pages/Certifications';
import { CopyPage } from './pages/CopyPage';
import { Reports } from './pages/Reports';
import { ProfilePage } from './pages/ProfilePage';
import type { ReactNode } from 'react';

function RequireAuth({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth();
    if (loading) {
        return (
            <div className="grid min-h-screen place-items-center text-sm text-ink-500">
                Memeriksa sesi…
            </div>
        );
    }
    if (!user) return <Navigate to="/login" replace />;
    return <>{children}</>;
}

export function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route
                    element={
                        <RequireAuth>
                            <Layout />
                        </RequireAuth>
                    }
                >
                    <Route index element={<Dashboard />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="projects" element={<Projects />} />
                    <Route path="skills" element={<Skills />} />
                    <Route path="certifications" element={<Certifications />} />
                    <Route path="copy" element={<CopyPage />} />
                    <Route path="reports" element={<Reports />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
