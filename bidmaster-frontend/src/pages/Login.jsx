import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function Login() {
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/auth/login', { phone, password });
            login(res.data);
            if (res.data.role === 'HOST') navigate('/dashboard/host');
            else if (res.data.role === 'ADMIN') navigate('/dashboard/admin');
            else navigate('/dashboard/user');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20 p-8 bg-dark rounded-xl shadow-2xl border border-gray-800">
            <h2 className="text-3xl font-bold mb-6 text-center text-white drop-shadow-md">Welcome Back</h2>
            {error && <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded mb-4 text-sm text-center font-medium">{error}</div>}
            <form onSubmit={handleLogin} className="space-y-5">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Phone Number</label>
                    <input
                        type="text"
                        className="w-full p-3 rounded-lg bg-darker border border-gray-700 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        placeholder="e.g. 9876543210"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
                    <input
                        type="password"
                        className="w-full p-3 rounded-lg bg-darker border border-gray-700 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                    />
                </div>
                <button type="submit" className="w-full bg-primary hover:bg-blue-600 text-white p-3 rounded-lg font-semibold tracking-wide transition-all shadow-lg hover:shadow-primary/20">
                    Login
                </button>
            </form>
            <div className="mt-6 text-center text-sm text-gray-400">
                Don't have an account? <Link to="/register" className="text-primary hover:text-blue-400 font-semibold transition-colors">Register here</Link>
            </div>
        </div>
    );
}
