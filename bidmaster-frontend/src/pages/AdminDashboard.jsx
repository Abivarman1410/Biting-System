import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminDashboard() {
    const [metrics, setMetrics] = useState(null);
    const [auctions, setAuctions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        try {
            const [metricsRes, auctionsRes] = await Promise.all([
                api.get('/admin/analytics'),
                api.get('/admin/auctions')
            ]);
            setMetrics(metricsRes.data);
            setAuctions(auctionsRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleDeleteAuction = async (roomId) => {
        if (window.confirm('ADMIN ALERT: Are you sure you want to permanently delete this auction? This action cannot be undone.')) {
            try {
                await api.delete(`/admin/auction/${roomId}`);
                fetchAdminData();
            } catch (err) {
                console.error('Admin delete failed', err);
                alert('Failed to delete auction.');
            }
        }
    };

    if (loading) return <div className="text-center mt-20 text-gray-400">Loading Analytics...</div>;

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4 bg-darker/50 p-6 rounded-2xl border border-gray-800/50">
                <div className="w-12 h-12 bg-rose-500/20 text-rose-500 rounded-xl flex items-center justify-center font-bold text-xl border border-rose-500/30 shadow-inner">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                </div>
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight">System Overview</h1>
                    <p className="text-gray-400 text-sm mt-1 font-medium">Monitor global auction statistics and activities.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-dark p-6 rounded-2xl border border-gray-800 shadow-xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                    <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Users</p>
                    <p className="text-4xl font-black text-white mt-3 relative z-10">{metrics?.totalUsers || 0}</p>
                </div>
                <div className="bg-dark p-6 rounded-2xl border border-gray-800 shadow-xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                    <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Auctions</p>
                    <p className="text-4xl font-black text-primary mt-3 relative z-10">{metrics?.totalAuctions || 0}</p>
                </div>
                <div className="bg-dark p-6 rounded-2xl border border-gray-800 shadow-xl relative overflow-hidden group hover:-translate-y-1 transition-transform border-t-2 border-t-green-500/50">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                    <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Total Earnings</p>
                    <p className="text-4xl font-black text-green-500 mt-3 relative z-10">₹{(metrics?.totalEarnings || 0).toLocaleString()}</p>
                </div>
                <div className="bg-dark p-6 rounded-2xl border border-gray-800 shadow-xl relative overflow-hidden group hover:-translate-y-1 transition-transform">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                    <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Successful Payments</p>
                    <p className="text-4xl font-black text-accent mt-3 relative z-10">{metrics?.successfulPayments || 0}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-dark rounded-2xl border border-gray-800 shadow-xl p-8 min-h-[300px] flex flex-col">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-primary"></div>
                        User Growth Chart
                    </h3>
                    <div className="flex-1 flex items-center justify-center text-gray-600 bg-darker/30 rounded-xl border border-gray-800/50 border-dashed">
                        [Chart Visualization Available in Full Version]
                    </div>
                </div>
                <div className="bg-dark rounded-2xl border border-gray-800 shadow-xl p-8 min-h-[300px] flex flex-col">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        Revenue Stream
                    </h3>
                    <div className="flex-1 flex items-center justify-center text-gray-600 bg-darker/30 rounded-xl border border-gray-800/50 border-dashed">
                        [Chart Visualization Available in Full Version]
                    </div>
                </div>
            </div>
            <div className="bg-dark rounded-[2.5rem] border border-gray-800 shadow-2xl overflow-hidden mt-10">
                <div className="p-8 border-b border-gray-800 flex justify-between items-center">
                    <h2 className="text-2xl font-black text-white px-2">Manage All Auctions</h2>
                    <span className="text-xs font-black text-gray-500 uppercase tracking-widest">{auctions.length} Rooms Found</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-darker/50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-800">
                            <tr>
                                <th className="px-8 py-6">ID</th>
                                <th className="px-8 py-6">Title</th>
                                <th className="px-8 py-6">Host</th>
                                <th className="px-8 py-6">Status</th>
                                <th className="px-8 py-6">Image</th>
                                <th className="px-8 py-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {auctions.map((a) => (
                                <tr key={a.id} className="hover:bg-primary/5 transition-colors group">
                                    <td className="px-8 py-6 text-xs font-mono text-gray-500">{a.id}</td>
                                    <td className="px-8 py-6 font-bold text-gray-300">{a.title}</td>
                                    <td className="px-8 py-6 font-medium text-gray-400">{a.host?.phone}</td>
                                    <td className="px-8 py-6">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${a.status === 'ONGOING' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                            {a.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        {a.imageUrl ? (
                                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-800">
                                                <img src={`http://localhost:8080${a.imageUrl}`} className="w-full h-full object-cover" alt="" />
                                            </div>
                                        ) : <span className="text-gray-600 italic text-xs">None</span>}
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <button
                                            onClick={() => handleDeleteAuction(a.id)}
                                            className="px-4 py-2 bg-rose-500/10 text-rose-500 rounded-xl font-black text-xs uppercase tracking-tighter hover:bg-rose-500 hover:text-white transition-all border border-rose-500/20"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
