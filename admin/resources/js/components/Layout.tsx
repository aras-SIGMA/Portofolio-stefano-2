import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

const links = [
    { to: '/', label: 'Dashboard', end: true },
    { to: '/profile', label: 'Profil' },
    { to: '/projects', label: 'Projects' },
    { to: '/skills', label: 'Skills' },
    { to: '/certifications', label: 'Sertifikasi' },
    { to: '/copy', label: 'Copy i18n' },
    { to: '/reports', label: 'Laporan' },
];

export function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    async function onLogout() {
        await logout();
        navigate('/login', { replace: true });
    }

    return (
        <div className="flex min-h-screen">
            <aside className="flex w-60 shrink-0 flex-col border-r border-ink-900/8 bg-white">
                <div className="flex items-center gap-2.5 px-5 py-5">
                    <div className="grid size-8 place-items-center rounded-lg bg-brand-500 text-sm font-bold text-white">
                        S
                    </div>
                    <div className="leading-tight">
                        <div className="text-sm font-semibold">Portofolio</div>
                        <div className="text-xs text-ink-500">Panel Admin</div>
                    </div>
                </div>

                <nav className="flex-1 space-y-0.5 px-3 py-2" aria-label="Navigasi admin">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.end}
                            className={({ isActive }) =>
                                `block rounded-lg px-3 py-2 text-sm font-medium transition ${
                                    isActive
                                        ? 'bg-brand-50 text-brand-700'
                                        : 'text-ink-700 hover:bg-surface'
                                }`
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="border-t border-ink-900/8 p-4">
                    <div className="mb-3 truncate text-xs text-ink-500" title={user?.email}>
                        {user?.name} · {user?.email}
                    </div>
                    <button
                        onClick={onLogout}
                        className="w-full rounded-lg border border-ink-900/12 px-3 py-2 text-sm font-medium text-ink-700 transition hover:bg-surface"
                    >
                        Keluar
                    </button>
                </div>
            </aside>

            <main className="min-w-0 flex-1 px-8 py-8">
                <Outlet />
            </main>
        </div>
    );
}
