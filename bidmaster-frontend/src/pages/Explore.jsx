import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const CATEGORIES = ['Electronics', 'Vehicles', 'Real Estate', 'Art', 'Collectibles', 'Fashion', 'Other'];

export default function Explore() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        category: '',
        location: '',
        minPrice: '',
        maxPrice: ''
    });

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.category) params.append('category', filters.category);
            if (filters.location) params.append('location', filters.location);
            if (filters.minPrice) params.append('minPrice', filters.minPrice);
            if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

            const res = await api.get(`/public/search?${params.toString()}`);
            setRooms(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchRooms();
    };

    return (
        <div className="max-w-7xl mx-auto space-y-12 pb-20">
            {/* Search Header */}
            <div className="relative py-20 px-8 rounded-[3rem] bg-gradient-to-br from-dark to-darker border border-gray-800 overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>

                <div className="relative max-w-3xl mx-auto text-center space-y-6">
                    <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase italic leading-none">
                        Discover <span className="text-primary italic-none">Treasures</span>
                    </h1>
                    <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Filter through hundreds of live auctions and find your next win</p>

                    <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-2 bg-darker/50 backdrop-blur-xl border border-gray-800 rounded-3xl shadow-2xl mt-12">
                        <select
                            value={filters.category}
                            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                            className="bg-dark border border-gray-800 rounded-2xl px-6 py-4 text-white text-sm focus:border-primary outline-none transition-all font-bold"
                        >
                            <option value="">All Categories</option>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input
                            type="text"
                            placeholder="Location..."
                            value={filters.location}
                            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                            className="bg-dark border border-gray-800 rounded-2xl px-6 py-4 text-white text-sm focus:border-primary outline-none transition-all font-bold"
                        />
                        <div className="flex gap-2">
                            <input
                                type="number"
                                placeholder="Min ₹"
                                value={filters.minPrice}
                                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                                className="w-1/2 bg-dark border border-gray-800 rounded-2xl px-4 py-4 text-white text-sm focus:border-primary outline-none transition-all font-bold"
                            />
                            <input
                                type="number"
                                placeholder="Max ₹"
                                value={filters.maxPrice}
                                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                                className="w-1/2 bg-dark border border-gray-800 rounded-2xl px-4 py-4 text-white text-sm focus:border-primary outline-none transition-all font-bold"
                            />
                        </div>
                        <button type="submit" className="bg-primary hover:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-primary/20 scale-100 hover:scale-105 active:scale-95">
                            Search
                        </button>
                    </form>
                </div>
            </div>

            {/* Results Grid */}
            <div className="space-y-8">
                <div className="flex items-center justify-between border-b border-gray-800 pb-6">
                    <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">Live Results <span className="text-gray-600 mx-2">/</span> <span className="text-primary">{rooms.length} found</span></h2>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="h-80 bg-gray-900/50 rounded-3xl animate-pulse"></div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {rooms.map(room => (
                            <Link key={room.id} to={`/room/${room.roomCode}`} className="group relative bg-dark rounded-[2rem] border border-gray-800 overflow-hidden hover:border-primary transition-all shadow-2xl flex flex-col scale-100 hover:scale-[1.02]">
                                <div className="h-56 overflow-hidden relative">
                                    <img src={room.imageUrl ? `http://localhost:8080${room.imageUrl}` : 'https://images.unsplash.com/photo-1558981806-ec527fa84c39'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                                    <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-dark to-transparent"></div>
                                    <div className="absolute top-6 right-6">
                                        <div className={`px-4 py-2 text-white text-[10px] font-black rounded-full uppercase tracking-widest shadow-lg
                                            ${room.status === 'ONGOING' ? 'bg-green-500 shadow-green-500/20' :
                                                room.status === 'UPCOMING' ? 'bg-blue-500 shadow-blue-500/20' :
                                                    room.status === 'ENDED' ? 'bg-gray-500 shadow-gray-500/20' :
                                                        'bg-red-500 shadow-red-500/20'}`}>
                                            {room.status}
                                        </div>
                                    </div>
                                    <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                                        <span className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">{room.category}</span>
                                        <span className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em] flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                            {room.location}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-8 space-y-6">
                                    <div>
                                        <h3 className="text-2xl font-black text-white group-hover:text-primary transition-colors tracking-tight line-clamp-1">{room.title}</h3>
                                        <p className="text-sm text-gray-500 mt-2 line-clamp-2 font-medium">{room.description}</p>
                                    </div>
                                    <div className="flex justify-between items-center pt-6 border-t border-gray-800">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Base Price</p>
                                            <p className="text-2xl font-black text-white">₹{room.startPrice.toLocaleString()}</p>
                                        </div>
                                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-lg shadow-primary/5">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {!loading && rooms.length === 0 && (
                    <div className="py-40 text-center space-y-4">
                        <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>
                        <h3 className="text-xl font-black text-white">No auctions found</h3>
                        <p className="text-gray-500 max-w-sm mx-auto font-bold uppercase tracking-widest text-[10px]">Try adjusting your filters or search terms</p>
                    </div>
                )}
            </div>
        </div>
    );
}
