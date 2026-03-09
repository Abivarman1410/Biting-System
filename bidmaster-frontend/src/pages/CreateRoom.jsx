import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CreateRoom() {
    const [formData, setFormData] = useState({
        title: '', description: '', category: '', location: '', startPrice: '', maxPrice: '', incrementValue: '', startTime: '', durationSeconds: ''
    });
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                if (formData[key] !== '') {
                    data.append(key, formData[key]);
                }
            });
            if (image) data.append('image', image);

            const res = await api.post('/host/auction/create', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigate(`/room/${res.data.roomCode}`);
        } catch (error) {
            console.error(error);
            alert("Failed to create room");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-dark p-10 rounded-3xl shadow-2xl border border-gray-800 mt-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

            <h1 className="text-4xl font-black text-white mb-2 relative z-10">Create Auction Room</h1>
            <p className="text-gray-400 mb-8 relative z-10">Set up your item details and auction parameters.</p>

            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Item Title</label>
                        <input type="text" className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
                            onChange={e => setFormData({ ...formData, title: e.target.value })} required placeholder="e.g. Vintage 1969 Mustang" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Description</label>
                        <textarea className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white h-28 focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
                            onChange={e => setFormData({ ...formData, description: e.target.value })} required placeholder="Describe the item's condition, history, and features..."></textarea>
                    </div>
                    <div className="relative">
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Category</label>
                        <select className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner appearance-none cursor-pointer"
                            onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                            <option value="">Select Category</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Vehicles">Vehicles</option>
                            <option value="Real Estate">Real Estate</option>
                            <option value="Collectibles">Collectibles</option>
                        </select>
                        <div className="absolute right-4 top-[3.2rem] pointer-events-none text-gray-500">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor font-bold">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-400 mb-2">City / Location</label>
                        <input type="text" className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
                            onChange={e => setFormData({ ...formData, location: e.target.value })} required placeholder="e.g. Mumbai" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Start Price (₹)</label>
                        <input type="number" className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
                            onChange={e => setFormData({ ...formData, startPrice: e.target.value })} required placeholder="1000" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Max Expected Price (₹) - Optional</label>
                        <input type="number" className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
                            onChange={e => setFormData({ ...formData, maxPrice: e.target.value })} placeholder="50000" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Increment Value (₹)</label>
                        <input type="number" className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
                            onChange={e => setFormData({ ...formData, incrementValue: e.target.value })} required placeholder="100" />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Duration (seconds)</label>
                        <input type="number" className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
                            onChange={e => setFormData({ ...formData, durationSeconds: e.target.value })} required placeholder="3600 (1 hour)" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-400 mb-2">Start Time</label>
                        <input type="datetime-local" className="w-full p-4 bg-darker border border-gray-700 rounded-xl text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner"
                            onChange={e => setFormData({ ...formData, startTime: e.target.value + ':00' })} required />
                    </div>
                    <div className="md:col-span-2 bg-darker p-4 rounded-xl border border-gray-700 border-dashed">
                        <label className="block text-sm font-semibold text-gray-400 mb-3">Upload Item Image</label>
                        <input type="file" className="w-full text-gray-400 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-primary file:text-white hover:file:bg-blue-600 file:transition-all file:shadow-lg file:cursor-pointer"
                            onChange={e => setImage(e.target.files[0])} />
                    </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-black py-4 rounded-xl shadow-lg shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98] mt-4">
                    {loading ? 'Processing...' : 'Launch Auction Room🚀'}
                </button>
            </form>
        </div>
    );
}
