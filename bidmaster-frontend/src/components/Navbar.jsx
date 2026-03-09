import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();

    return (
        <nav className="bg-dark p-4 flex justify-between items-center shadow-lg border-b border-gray-800 sticky top-0 z-50">
            <div className="flex items-center gap-8">
                <Link to="/" className="text-2xl font-black text-primary tracking-tighter hover:scale-105 transition-transform">
                    BIDMASTER<span className="text-white">PRO</span>
                </Link>
                <Link to="/explore" className="hidden sm:block text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-primary transition-colors">
                    Explore
                </Link>
            </div>

            <div className="flex items-center gap-6">
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-xl bg-gray-100 dark:bg-darker border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:text-primary transition-all"
                    title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                    {isDarkMode ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M16.95 16.95l.707.707M7.05 7.05l.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" /></svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                    )}
                </button>

                {user ? (
                    <div className="flex items-center gap-6">
                        <NotificationBell />

                        <div className="hidden md:flex flex-col items-end">
                            <span className="text-xs font-black text-white uppercase tracking-widest">{user.name}</span>
                            <span className="text-[10px] text-primary font-bold uppercase tracking-tighter">{user.role}</span>
                        </div>

                        <div className="flex gap-4 items-center">
                            {user.role === 'HOST' ? (
                                <Link to="/dashboard/host" className="text-sm text-primary hover:text-blue-400 transition-colors font-black uppercase tracking-wider">Host Panel</Link>
                            ) : (
                                <Link to="/dashboard/user" className="text-sm text-gray-300 hover:text-white transition-colors font-bold border-b-2 border-transparent hover:border-primary">Dashboard</Link>
                            )}
                            <button onClick={logout} className="text-sm font-black text-rose-500 hover:text-rose-400 bg-rose-500/10 px-4 py-2 rounded-xl border border-rose-500/20 transition-all">Logout</button>
                        </div>
                    </div>
                ) : (
                    <Link to="/login" className="text-sm text-primary hover:text-blue-400 font-semibold px-6 py-2.5 bg-primary/10 rounded-xl transition-all hover:bg-primary/20">
                        Login / Register
                    </Link>
                )}
            </div>
        </nav>
    );
}
