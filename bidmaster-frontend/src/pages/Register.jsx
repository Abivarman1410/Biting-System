import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function Register() {
    const [formData, setFormData] = useState({ name: '', phone: '', location: '', password: '', role: 'USER' });
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', formData);
            setStep(2);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/verify-otp', { phone: formData.phone, otp });
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.message || 'OTP Verification failed');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20 p-8 bg-dark rounded-xl shadow-2xl border border-gray-800">
            <h2 className="text-3xl font-bold mb-6 text-center text-white drop-shadow-md">
                {step === 1 ? 'Create Account' : 'Verify Phone'}
            </h2>
            {error && <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded mb-4 text-sm text-center font-medium">{error}</div>}

            {step === 1 ? (
                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Full Name</label>
                        <input type="text" className="w-full p-2.5 rounded-lg bg-darker border border-gray-700 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Phone Number</label>
                        <input type="text" className="w-full p-2.5 rounded-lg bg-darker border border-gray-700 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Location</label>
                        <input type="text" className="w-full p-2.5 rounded-lg bg-darker border border-gray-700 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Password</label>
                        <input type="password" className="w-full p-2.5 rounded-lg bg-darker border border-gray-700 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Role</label>
                        <select className="w-full p-2.5 rounded-lg bg-darker border border-gray-700 text-white focus:outline-none focus:border-primary transition-all"
                            value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                            <option value="USER">Buyer (User)</option>
                            <option value="HOST">Seller (Host)</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-primary hover:bg-blue-600 text-white p-3 rounded-lg font-semibold tracking-wide transition-all mt-2">
                        Sign Up
                    </button>
                </form>
            ) : (
                <form onSubmit={handleVerify} className="space-y-5">
                    <p className="text-gray-400 text-sm text-center mb-4">We've sent a 6-digit OTP to {formData.phone}.</p>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Enter OTP</label>
                        <input type="text" className="w-full p-3 rounded-lg bg-darker border border-gray-700 text-white focus:outline-none focus:border-primary text-center tracking-[0.5em] text-xl transition-all"
                            value={otp} onChange={(e) => setOtp(e.target.value)} required placeholder="------" maxLength={6} />
                    </div>
                    <button type="submit" className="w-full bg-accent hover:bg-yellow-600 text-darker p-3 rounded-lg font-bold tracking-wide transition-all shadow-lg hover:shadow-accent/20">
                        Verify & Proceed
                    </button>
                </form>
            )}

            {step === 1 && (
                <div className="mt-6 text-center text-sm text-gray-400">
                    Already have an account? <Link to="/login" className="text-primary hover:text-blue-400 font-semibold transition-colors">Login</Link>
                </div>
            )}
        </div>
    );
}
