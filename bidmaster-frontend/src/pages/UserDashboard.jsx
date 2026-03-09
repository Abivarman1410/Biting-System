import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function UserDashboard() {
    const { user: authUser } = useAuth();
    const [data, setData] = useState({
        profile: {},
        wonItems: [],
        itemsWonCount: 0,
        recentBids: [],
        joinedRooms: [],
        recommendations: [],
        totalPaid: 0,
        activeBidsCount: 0,
        totalBidsCount: 0,
        totalParticipatedCount: 0,
        favoriteRooms: [],
        transactions: []
    });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('live'); // live, upcoming, ended, saved
    const [roomCode, setRoomCode] = useState('');
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [editForm, setEditForm] = useState({ name: '', location: '', bio: '' });
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([
            api.get('/user/dashboard'),
            api.get('/user/transactions'),
            api.get('/user/recommendations').catch(() => ({ data: [] }))
        ]).then(([dashboardRes, transactionsRes, recommendationsRes]) => {
            const dashboardData = dashboardRes.data;
            const userData = dashboardData.user || {};

            // Fallback for name from AuthContext if missing in API response
            if (!userData.name && authUser?.name) {
                userData.name = authUser.name;
            }

            setData(prevData => ({
                ...prevData,
                ...dashboardData,
                profile: userData,
                totalPaid: dashboardData.totalSpent || 0,
                activeBidsCount: dashboardData.activeBids || 0,
                itemsWonCount: dashboardData.itemsWon || 0,
                totalParticipatedCount: dashboardData.joinedRooms?.length || 0,
                transactions: transactionsRes.data || [],
                recommendations: recommendationsRes.data || []
            }));
            setEditForm({
                name: userData.name || '',
                location: userData.location || '',
                bio: userData.bio || ''
            });
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, [authUser]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put('/user/profile', editForm);
            setData(prev => ({ ...prev, profile: res.data }));
            setShowEditProfile(false);
        } catch (err) { console.error(err); }
    };

    const handleJoin = (e) => {
        e.preventDefault();
        if (roomCode.length === 6) {
            navigate(`/room/${roomCode}`);
        }
    };

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 font-medium animate-pulse">Preparing your personalized dashboard...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-10 pb-20">
            {/* Header & Quick Join */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <h1 className="text-4xl font-black text-white tracking-tight">
                            Hi, <span className="text-primary">{data.profile.name}</span>!
                        </h1>
                        <button
                            onClick={() => setShowEditProfile(true)}
                            className="p-2 h-fit bg-gray-100 dark:bg-dark border border-gray-200 dark:border-gray-800 rounded-xl text-gray-400 hover:text-primary transition-all"
                            title="Edit Profile"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                    </div>
                    <p className="text-gray-400 flex flex-wrap items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        {data.profile.location} • {data.profile.phone}
                        {data.profile.bio && <span className="text-primary/70 font-medium italic underline underline-offset-4 decoration-primary/20">"{data.profile.bio}"</span>}
                    </p>
                </div>

                <div className="w-full md:w-80">
                    <form onSubmit={handleJoin} className="relative group">
                        <input
                            type="text"
                            placeholder="Enter Room Code"
                            maxLength={6}
                            className="w-full pl-5 pr-12 py-4 bg-dark border border-gray-800 rounded-2xl text-white font-bold tracking-[0.2em] focus:border-primary focus:outline-none transition-all group-hover:border-gray-700"
                            value={roomCode}
                            onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, ''))}
                        />
                        <button type="submit" className="absolute right-3 top-3 p-2 bg-primary hover:bg-blue-600 text-white rounded-xl transition-all">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </form>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-dark p-8 rounded-3xl border border-gray-800 shadow-2xl">
                    <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Total Spent</p>
                    <p className="text-4xl font-black text-white">₹{data.totalPaid.toLocaleString()}</p>
                </div>
                <div className="bg-dark p-8 rounded-3xl border border-gray-800 shadow-2xl">
                    <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Items Won</p>
                    <p className="text-4xl font-black text-accent">{data.itemsWonCount}</p>
                </div>
                <div className="bg-dark p-8 rounded-3xl border border-gray-800 shadow-2xl">
                    <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Active Bids</p>
                    <p className="text-4xl font-black text-blue-400">{data.activeBidsCount}</p>
                </div>
                <div className="bg-dark p-8 rounded-3xl border border-gray-800 shadow-2xl">
                    <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Success Rate</p>
                    <p className="text-4xl font-black text-green-400">
                        {data.totalParticipatedCount > 0 ? Math.round((data.itemsWonCount / data.totalParticipatedCount) * 100) : 0}%
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Main Content: Tabs */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="flex gap-8 border-b border-gray-800 mb-8 overflow-x-auto">
                        {['live', 'upcoming', 'ended', 'saved'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap relative ${activeTab === tab ? 'text-primary' : 'text-gray-600 hover:text-gray-400'}`}
                            >
                                {tab === 'live' && 'Live Auctions'}
                                {tab === 'upcoming' && 'Upcoming'}
                                {tab === 'ended' && 'Ended'}
                                {tab === 'saved' && 'Saved Auctions'}
                                {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-1 bg-primary rounded-full shadow-[0_-4px_10px_rgba(29,78,216,0.5)]"></div>}
                            </button>
                        ))}
                    </div>

                    <div className="animate-fade-in">
                        {/* History sections removed for manual testing */}

                        {['live', 'upcoming', 'ended'].includes(activeTab) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {data.joinedRooms
                                    .filter(room => {
                                        if (activeTab === 'live') return room.status === 'ONGOING';
                                        if (activeTab === 'upcoming') return room.status === 'UPCOMING';
                                        if (activeTab === 'ended') return ['CLOSED', 'FINISHED', 'ENDED'].includes(room.status);
                                        return false;
                                    })
                                    .map((room) => (
                                        <Link key={room.id} to={`/room/${room.roomCode}`} className="flex items-center gap-4 bg-darker p-4 rounded-3xl border border-gray-800 hover:border-primary/50 transition-all group">
                                            <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                                                <img src={room.imageUrl ? `http://localhost:8080${room.imageUrl}` : 'https://images.unsplash.com/photo-1558981806-ec527fa84c39'} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-white font-bold truncate">{room.title}</h3>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className={`w-2 h-2 rounded-full ${room.status === 'ONGOING' ? 'bg-green-500 animate-pulse' : (room.status === 'UPCOMING' ? 'bg-yellow-500' : 'bg-red-500')}`}></span>
                                                    <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{room.status}</span>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-gray-500 font-black uppercase">CODE</p>
                                                <p className="text-primary font-black tracking-tighter">{room.roomCode}</p>
                                            </div>
                                        </Link>
                                    ))}
                                {data.joinedRooms.filter(room => {
                                    if (activeTab === 'live') return room.status === 'ONGOING';
                                    if (activeTab === 'upcoming') return room.status === 'UPCOMING';
                                    if (activeTab === 'ended') return ['CLOSED', 'FINISHED', 'ENDED'].includes(room.status);
                                    return false;
                                }).length === 0 && (
                                        <div className="col-span-full py-20 text-center text-gray-500 border-2 border-dashed border-gray-800 rounded-[2.5rem]">
                                            {activeTab === 'live' && 'Explore auctions and join your first live room!'}
                                            {activeTab === 'upcoming' && "You haven't registered for any upcoming auctions yet."}
                                            {activeTab === 'ended' && "You don't have any ended auctions in your history."}
                                        </div>
                                    )}
                            </div>
                        )}

                        {activeTab === 'saved' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {data.favoriteRooms.map((room, i) => (
                                    <Link key={i} to={`/room/${room.roomCode}`} className="group bg-darker p-4 rounded-3xl border border-gray-800 overflow-hidden hover:border-primary/50 transition-all flex gap-4">
                                        <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0">
                                            <img src={room.imageUrl ? `http://localhost:8080${room.imageUrl}` : 'https://images.unsplash.com/photo-1558981806-ec527fa84c39'} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-white line-clamp-1 group-hover:text-primary transition-colors">{room.title}</h4>
                                            <p className="text-primary font-black mt-1 text-lg">₹{room.startPrice.toLocaleString()}</p>
                                            <p className="text-[10px] font-mono text-gray-600 uppercase mt-1">CODE: {room.roomCode}</p>
                                        </div>
                                    </Link>
                                ))}
                                {data.favoriteRooms.length === 0 && (
                                    <div className="col-span-full py-20 text-center text-gray-500 border-2 border-dashed border-gray-800 rounded-[2.5rem]">
                                        Save your favorite auctions here for quick access.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-10">
                    {/* Winning History section removed for manual testing */}

                    <section className="space-y-6">
                        <h2 className="text-2xl font-black text-white px-2">Suggested</h2>
                        <div className="space-y-4">
                            {data.recommendations.slice(0, 3).map(room => (
                                <Link key={room.id} to={`/room/${room.roomCode}`} className="block group">
                                    <div className="bg-dark p-4 rounded-3xl border border-gray-800 group-hover:border-accent/50 transition-all flex gap-4">
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0">
                                            <img src={room.imageUrl ? `http://localhost:8080${room.imageUrl}` : 'https://images.unsplash.com/photo-1558981806-ec527fa84c39'} className="w-full h-full object-cover group-hover:scale-110 transition-transform shadow-xl" alt="" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-white font-bold text-sm truncate">{room.title}</h3>
                                            <div className="flex items-center justify-between mt-1">
                                                <span className="text-xs text-gray-500">₹{room.startPrice.toLocaleString()}</span>
                                                <span className="text-[10px] bg-accent/20 text-accent px-2 py-0.5 rounded-full font-black">JOIN</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {showEditProfile && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="bg-dark border border-gray-800 rounded-[3rem] w-full max-w-md p-10 shadow-3xl">
                        <h2 className="text-3xl font-black text-white mb-8 tracking-tight">Profile Details</h2>
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div>
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Display Name</label>
                                <input
                                    type="text"
                                    className="w-full px-5 py-4 bg-darker border border-gray-800 rounded-2xl text-white font-bold focus:border-primary focus:outline-none transition-all"
                                    value={editForm.name}
                                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Current Location</label>
                                <input
                                    type="text"
                                    className="w-full px-5 py-4 bg-darker border border-gray-800 rounded-2xl text-white font-bold focus:border-primary focus:outline-none transition-all"
                                    value={editForm.location}
                                    onChange={e => setEditForm({ ...editForm, location: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-3 ml-1">Bio / Slogan</label>
                                <textarea
                                    className="w-full px-5 py-4 bg-darker border border-gray-800 rounded-2xl text-white font-medium h-24 focus:border-primary focus:outline-none resize-none transition-all"
                                    value={editForm.bio}
                                    placeholder="Tell the community about yourself..."
                                    onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setShowEditProfile(false)} className="flex-1 py-4 text-gray-500 font-black uppercase text-xs tracking-widest hover:text-white transition-all">Cancel</button>
                                <button type="submit" className="flex-[2] py-4 bg-primary text-white font-black rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-primary/20">Update Profile</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
