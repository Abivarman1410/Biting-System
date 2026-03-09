import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import VerifiedBadge from '../components/VerifiedBadge';
import { useAuth } from '../context/AuthContext';

export default function Home() {
    const [loading, setLoading] = useState(true);
    const [auctions, setAuctions] = useState([]);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        location: '',
        category: '',
        minPrice: '',
        maxPrice: ''
    });
    const [roomCode, setRoomCode] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchAuctions();
    }, []);

    const fetchAuctions = () => {
        setLoading(true);
        setError(null);
        const params = {};
        if (filters.location) params.location = filters.location;
        if (filters.category) params.category = filters.category;
        if (filters.minPrice) params.minPrice = filters.minPrice;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;

        api.get('/public/search', { params })
            .then(res => {
                setAuctions(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                const msg = err.response?.data?.message || err.message;
                const type = err.response?.data?.type ? ` [${err.response.data.type}]` : "";
                setError(`Search failed: ${msg}${type}`);
                setLoading(false);
            });
    };

    const handleJoin = (e) => {
        e.preventDefault();
        if (roomCode.length === 6) {
            navigate(`/room/${roomCode}`);
        } else {
            alert("Please enter a valid 6-digit room code");
        }
    };

    return (
        <div className="space-y-16 py-10">
            {/* Hero Section */}
            <section className="text-center space-y-6">
                <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-secondary drop-shadow-sm leading-tight pb-2">
                    Win the Best Deals in Real-Time
                </h1>
                <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
                    Join exclusive live auctions, bid against others, and secure premium items instantly.
                </p>

                <div className="max-w-md mx-auto pt-6">
                    <form onSubmit={handleJoin} className="relative group">
                        <input
                            type="text"
                            placeholder="Enter 6-Digit Room Code"
                            className="w-full p-5 bg-dark border-2 border-gray-800 rounded-2xl text-white text-center text-2xl font-black tracking-[0.2em] focus:border-primary focus:outline-none transition-all shadow-2xl group-hover:border-gray-700"
                            value={roomCode}
                            onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').substring(0, 6))}
                        />
                        <button type="submit" className="mt-4 w-full py-4 bg-primary hover:bg-blue-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]">
                            Join Auction Room
                        </button>
                    </form>
                </div>

                <div className="flex justify-center gap-4 pt-4">
                    <Link to="/register" className="px-8 py-3 bg-darker hover:bg-gray-800 border border-gray-700 text-white rounded-full font-bold transition-all hover:-translate-y-1">
                        Get Started
                    </Link>
                    <Link to="/room/create" className="px-8 py-3 bg-secondary/20 hover:bg-secondary/30 border border-secondary/50 text-secondary rounded-full font-bold transition-all hover:-translate-y-1">
                        Host an Auction
                    </Link>
                </div>
            </section>

            {/* Bidding Features */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { title: "Find Items", desc: "Browse through categories like Bikes, Cars, Electronics.", color: "primary" },
                    { title: "Bid in Real-Time", desc: "Join live rooms and place bids against competitors.", color: "accent" },
                    { title: "Win & Pay", desc: "Secure items with 10% advance payment instantly.", color: "secondary" }
                ].map((f, i) => (
                    <div key={i} className={`bg-dark p-6 rounded-2xl border border-gray-800 shadow-xl group hover:border-${f.color}/50 transition-all`}>
                        <div className={`w-12 h-12 bg-${f.color}/20 text-${f.color} flex items-center justify-center rounded-xl mb-4 text-xl font-black group-hover:scale-110 transition-transform`}>{i + 1}</div>
                        <h3 className="text-xl font-bold text-white mb-2">{f.title}</h3>
                        <p className="text-gray-400 text-sm">{f.desc}</p>
                    </div>
                ))}
            </section>

            {/* Browse & Filters */}
            <section className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <h2 className="text-3xl font-black text-white">Browse Live Auctions</h2>
                    <div className="flex flex-wrap gap-3">
                        <select
                            value={filters.category}
                            onChange={e => setFilters({ ...filters, category: e.target.value })}
                            className="bg-dark border border-gray-800 text-gray-400 px-4 py-2 rounded-xl focus:outline-none focus:border-primary"
                        >
                            <option value="">All Categories</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Vehicles">Vehicles</option>
                            <option value="Real Estate">Real Estate</option>
                            <option value="Collectibles">Collectibles</option>
                        </select>
                        <input
                            type="text"
                            placeholder="Filter by City..."
                            value={filters.location}
                            onChange={e => setFilters({ ...filters, location: e.target.value })}
                            className="bg-gray-100 dark:bg-dark border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 px-4 py-2 rounded-xl focus:outline-none focus:border-primary"
                        />
                        <div className="flex gap-2 items-center">
                            <input
                                type="number"
                                placeholder="Min ₹"
                                value={filters.minPrice}
                                onChange={e => setFilters({ ...filters, minPrice: e.target.value })}
                                className="w-24 bg-gray-100 dark:bg-dark border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 px-3 py-2 rounded-xl focus:outline-none focus:border-primary text-sm"
                            />
                            <span className="text-gray-400">-</span>
                            <input
                                type="number"
                                placeholder="Max ₹"
                                value={filters.maxPrice}
                                onChange={e => setFilters({ ...filters, maxPrice: e.target.value })}
                                className="w-24 bg-gray-100 dark:bg-dark border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 px-3 py-2 rounded-xl focus:outline-none focus:border-primary text-sm"
                            />
                        </div>
                        <button onClick={fetchAuctions} className="px-6 py-2 bg-primary text-white font-bold rounded-xl hover:bg-blue-600 transition-all">
                            Search
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-6 rounded-2xl text-center font-bold">
                        {error}
                        <button onClick={fetchAuctions} className="ml-4 underline hover:text-red-400">Retry</button>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {auctions.map(room => (
                        <Link key={room.id} to={`/room/${room.roomCode}`} className="group bg-dark rounded-3xl border border-gray-800 overflow-hidden hover:border-primary/50 transition-all shadow-2xl">
                            <div className="h-56 overflow-hidden relative group">
                                <img src={room.imageUrl ? `http://localhost:8080${room.imageUrl}` : 'https://images.unsplash.com/photo-1558981806-ec527fa84c39'} alt={room.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                <div className="absolute top-4 right-4 h-3 w-3 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]"></div>
                                <div className="absolute top-4 right-4 bg-dark/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black text-primary border border-primary/30 uppercase">
                                    {room.status}
                                </div>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{room.category || 'General'} • {room.location}</p>
                                    <h3 className="text-lg font-bold text-white line-clamp-1 group-hover:text-primary transition-colors">{room.title}</h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex -space-x-2">
                                        <div className="w-6 h-6 rounded-full bg-primary border-2 border-dark flex items-center justify-center text-[8px] font-black text-white">H</div>
                                    </div>
                                    <span className="text-xs font-bold text-gray-400 group-hover:text-primary transition-colors flex items-center gap-1">
                                        {room.hostName}
                                        {room.hostVerified && <VerifiedBadge className="w-3 h-3" />}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                                    <div>
                                        <p className="text-[10px] text-gray-500 font-bold uppercase">Starting Price</p>
                                        <p className="text-xl font-black text-white">₹{room.startPrice.toLocaleString()}</p>
                                    </div>
                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                    {!loading && auctions.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-darker/30 rounded-3xl border-2 border-dashed border-gray-800">
                            <p className="text-gray-500 font-medium text-lg">No auctions found matching your filters.</p>
                            <button onClick={() => { setFilters({ location: '', category: '' }); fetchAuctions(); }} className="mt-4 text-primary font-bold hover:underline">Clear all filters</button>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
