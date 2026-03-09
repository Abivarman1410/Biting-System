import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function HostDashboard() {
    const { user: profile } = useAuth();
    const [loading, setLoading] = useState(true);
    const [auctions, setAuctions] = useState([]);
    const [error, setError] = useState(null);
    const [metrics, setMetrics] = useState({
        totalEarnings: 0,
        realEarnings: 0,
        totalItems: 0,
        activeAuctions: 0,
        isVerified: false,
        activityData: []
    });
    const navigate = useNavigate();

    useEffect(() => {
        fetchHostData();
    }, []);

    const fetchHostData = async () => {
        try {
            const [roomsRes, analyticsRes] = await Promise.all([
                api.get('/host/auction/my-auctions'),
                api.get('/host/auction/analytics')
            ]);
            setAuctions(roomsRes.data);
            setMetrics(analyticsRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.message || err.message;
            const type = err.response?.data?.type ? ` [${err.response.data.type}]` : "";
            setError(`Failed to load host data: ${msg}${type}`);
            setLoading(false);
        }
    };

    const handleDelete = async (e, roomId) => {
        e.preventDefault();
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this auction? All associated data will be removed.')) {
            try {
                await api.delete(`/host/auction/${roomId}`);
                fetchHostData();
            } catch (err) {
                console.error('Delete failed', err);
                alert('Could not delete auction.');
            }
        }
    };

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 font-medium animate-pulse">Loading Host Panel...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-10 pb-20">
            {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-6 rounded-2xl text-center font-bold">
                    {error}
                    <button onClick={fetchHostData} className="ml-4 underline hover:text-red-400">Retry</button>
                </div>
            )}
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-4 mb-2">
                        <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">{profile?.name}</h1>
                        {metrics.isVerified && (
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full group cursor-help" title="Identity Verified">
                                <svg className="w-3 h-3 text-primary" fill="currentColor" viewBox="0 0 20 20"><path d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" /></svg>
                                <span className="text-[10px] font-black uppercase text-primary tracking-widest">Verified Host</span>
                            </div>
                        )}
                    </div>
                    <p className="text-gray-400">Manage your auctions and track your performance.</p>
                </div>
                <Link to="/room/create" className="px-8 py-4 bg-primary hover:bg-blue-600 text-white rounded-2xl font-bold transition-all shadow-xl shadow-primary/20">
                    + Create New Auction
                </Link>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-dark p-8 rounded-3xl border border-gray-800 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-primary/10 transition-all"></div>
                    <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Total Earnings</p>
                    <p className="text-4xl font-black text-white">₹{(metrics.realEarnings || 0).toLocaleString()}</p>
                </div>
                <div className="bg-dark p-8 rounded-3xl border border-gray-800 shadow-2xl">
                    <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Items Listed</p>
                    <p className="text-4xl font-black text-accent">{metrics.totalItems}</p>
                </div>
                <div className="bg-dark p-8 rounded-3xl border border-gray-800 shadow-2xl">
                    <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Ongoing</p>
                    <p className="text-4xl font-black text-primary">{metrics.activeAuctions}</p>
                </div>
            </div>

            {/* Analytics Graph */}
            <div className="bg-dark border border-gray-800 p-8 rounded-[2.5rem] shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-black text-white">Activity & Performance</h2>
                        <p className="text-sm text-gray-500">Earnings and bid activity over the last 7 days</p>
                    </div>
                </div>
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={metrics.activityData}>
                            <defs>
                                <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                            <YAxis hide />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '1rem', border: '1px solid #1e293b' }}
                                itemStyle={{ fontWeight: '800' }}
                            />
                            <Area type="monotone" dataKey="earnings" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorEarnings)" />
                            <Area type="monotone" dataKey="bids" stroke="#10b981" strokeWidth={4} fill="transparent" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* My Auctions List */}
            <section className="space-y-6">
                <h2 className="text-2xl font-black text-white">Your Auction Rooms</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {auctions.map(room => (
                        <Link key={room.id} to={`/room/${room.roomCode}`} className="group bg-dark rounded-3xl border border-gray-800 overflow-hidden hover:border-primary/50 transition-all shadow-2xl flex flex-col">
                            <div className="h-48 overflow-hidden relative">
                                <img src={room.imageUrl ? `http://localhost:8080${room.imageUrl}` : 'https://images.unsplash.com/photo-1558981806-ec527fa84c39'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-black border uppercase backdrop-blur-md ${room.status === 'ONGOING' ? 'bg-green-500/20 border-green-500/50 text-green-500' : 'bg-yellow-500/20 border-yellow-500/50 text-yellow-500'}`}>
                                    {room.status}
                                </div>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors line-clamp-1">{room.title}</h3>
                                        <button
                                            onClick={(e) => handleDelete(e, room.id)}
                                            className="p-2 text-gray-500 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                                            title="Delete Auction"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 font-mono mt-1">CODE: {room.roomCode}</p>
                                </div>
                                <div className="flex justify-between items-center pt-4 border-t border-gray-800">
                                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Base Price</span>
                                    <span className="text-xl font-black text-primary">₹{room.startPrice.toLocaleString()}</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
                {auctions.length === 0 && (
                    <div className="py-20 text-center bg-dark/50 rounded-[2.5rem] border-2 border-dashed border-gray-800">
                        <p className="text-gray-500 text-lg">You haven't created any auctions yet.</p>
                        <Link to="/room/create" className="text-primary font-bold mt-2 inline-block hover:underline">Start selling today →</Link>
                    </div>
                )}
            </section>
        </div>
    );
}
