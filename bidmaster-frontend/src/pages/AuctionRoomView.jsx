import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useSocket } from '../hooks/useSocket';
import VerifiedBadge from '../components/VerifiedBadge';
import ImageViewer from '../components/ImageViewer';
import { useAuth } from '../context/AuthContext';

export default function AuctionRoomView() {
    const { roomId } = useParams();
    const [room, setRoom] = useState(null);
    const [currentPrice, setCurrentBid] = useState(0);
    const [lastBidder, setLastBidder] = useState('None');
    const { messages, connected, sendBid } = useSocket(roomId);
    const { user } = useAuth();
    const navigate = useNavigate();
    const [participants, setParticipants] = useState([]);
    const [timeLeft, setTimeLeft] = useState(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [showZoom, setShowZoom] = useState(false);
    const [chatMessages, setChatMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [reportingUser, setReportingUser] = useState(null);
    const [reportReason, setReportReason] = useState('');
    const [error, setError] = useState(null);
    const chatEndRef = useRef(null);

    useEffect(() => {
        api.get(`/user/auction/${roomId}`) // roomId here is the code from params
            .then(res => {
                const roomData = res.data;
                setRoom(roomData);
                setCurrentBid(roomData.startPrice);

                // Now that we have the real numeric ID from roomData.id
                if (user) {
                    api.post(`/user/auction/${roomData.id}/join`).catch(console.error);
                }

                // Fetch chat using the numeric ID
                api.get(`/chat/${roomData.id}`)
                    .then(chatRes => setChatMessages(chatRes.data))
                    .catch(console.error);
            })
            .catch(err => {
                console.error("Failed to load auction room:", err);
                const msg = err.response?.data?.message || err.message;
                const type = err.response?.data?.type ? ` (${err.response.data.type})` : "";
                setError(`${msg}${type}`);
            });
    }, [roomId, user]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages]);

    useEffect(() => {
        window.onChatMessage = (msg) => {
            // Avoid duplicates from self (since handleSendMessage already appends)
            if (msg.sender?.id !== user?.id) {
                setChatMessages(prev => [...prev, msg]);
            }
        };
        return () => { window.onChatMessage = null; };
    }, [user]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !user) return;

        const msg = {
            room: { id: room.id }, // Use room.id which is guaranteed numeric
            sender: { id: user.id },
            senderName: user.name,
            content: newMessage
        };

        try {
            // In a full STOMP setup, you'd use stompClient.send
            // For now, let's post to API and expect it to broadcast (if configured)
            // Or just append to local for demo if broadcast isn't ready
            const res = await api.post(`/chat/send`, msg);
            setChatMessages(prev => [...prev, res.data]);
            setNewMessage('');
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        if (user?.role === 'HOST' && room?.host?.phone === user.phone) {
            const fetchParticipants = () => {
                api.get(`/host/auction/${room.id}/participants`)
                    .then(res => setParticipants(res.data))
                    .catch(console.error);
            };
            fetchParticipants();
            const interval = setInterval(fetchParticipants, 5000);
            return () => clearInterval(interval);
        }
    }, [room, user]);

    const handleReport = async () => {
        if (!reportReason) return;
        try {
            await api.post(`/user/report/${reportingUser.id}`, { reason: reportReason });
            alert('User reported successfully');
            setReportingUser(null);
            setReportReason('');
        } catch (err) {
            console.error('Report failed', err);
        }
    };

    useEffect(() => {
        if (messages.length > 0) {
            const latest = messages[messages.length - 1];
            if (latest.currentPrice) {
                setCurrentBid(latest.currentPrice);
                // Play sound for new bid
                const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
                audio.play().catch(console.error);
            }
            if (latest.lastBidderName) setLastBidder(latest.lastBidderName);
            if (latest.message === 'Auction Ended!') {
                setRoom(prev => ({ ...prev, status: 'ENDED' }));
            }
        }
    }, [messages]);

    useEffect(() => {
        if (room?.status === 'ONGOING' && room?.endTime) {
            const timer = setInterval(() => {
                const now = new Date().getTime();
                const end = new Date(room.endTime).getTime();
                const diff = end - now;

                if (diff <= 0) {
                    setTimeLeft('ENDED');
                    setRoom(prev => ({ ...prev, status: 'ENDED' }));
                    clearInterval(timer);
                } else {
                    const h = Math.floor(diff / 3600000);
                    const m = Math.floor((diff % 3600000) / 60000);
                    const s = Math.floor((diff % 60000) / 1000);
                    setTimeLeft(`${h}h ${m}m ${s}s`);
                }
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [room]);

    const handleBid = () => {
        if (user?.role === 'HOST' && room?.host?.phone === user.phone) {
            alert("Hosts cannot bid on their own auctions!");
            return;
        }
        sendBid(user?.id || 1, currentPrice);
    };

    const handlePayment = async () => {
        try {
            const res = await api.post('/payment/create-order', { userId: user.id, roomId: room.id, amount: currentPrice * 0.1 });
            alert("Payment gateway simulated... Success!");
            await api.post('/payment/verify', { transactionId: res.data.transactionId, paymentId: 'mock_pay_id', paymentSignature: 'mock_sig' });
            navigate('/dashboard/user');
        } catch (e) {
            alert("Payment Success Simulation Mode!");
            navigate('/dashboard/user');
        }
    };

    if (error) {
        return (
            <div className="flex flex-col h-screen items-center justify-center bg-dark p-8">
                <div className="bg-red-500/10 border border-red-500/50 p-10 rounded-[2.5rem] text-center max-w-xl shadow-2xl">
                    <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <h2 className="text-3xl font-black text-white mb-4">Access Restricted</h2>
                    <p className="text-gray-400 font-bold mb-8 leading-relaxed">{error}</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-8 py-4 bg-primary hover:bg-blue-600 text-white rounded-2xl font-black transition-all shadow-lg shadow-primary/20"
                    >
                        Return Home
                    </button>
                </div>
            </div>
        );
    }

    if (!room) return <div className="flex h-64 items-center justify-center text-gray-400 font-bold text-xl animate-pulse">Loading Room Data...</div>;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-6">
            <div className="lg:col-span-3 space-y-6">
                <div className="bg-dark rounded-3xl border border-gray-800 overflow-hidden shadow-2xl relative group">
                    <div className="absolute top-4 left-4 z-10">
                        <span className={`px-4 py-2 rounded-full text-sm font-black tracking-widest uppercase shadow-lg backdrop-blur-md ${room.status === 'ONGOING' ? 'bg-green-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
                            ● {room.status}
                        </span>
                        <span className="ml-2 px-4 py-2 rounded-full text-sm font-black tracking-widest uppercase shadow-lg backdrop-blur-md bg-darker/80 text-primary border border-primary/30">
                            CODE: {room.roomCode}
                        </span>
                    </div>
                    <div className="h-96 w-full overflow-hidden relative group cursor-zoom-in" onClick={() => setShowZoom(true)}>
                        <img src={room.imageUrl ? `http://localhost:8080${room.imageUrl}` : 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=1200'} alt={room.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-darker via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity"></div>
                        <div className="absolute top-4 right-4 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-[10px] text-white font-black uppercase tracking-widest flex items-center gap-2">
                            🔍 Click to Zoom
                        </div>
                        {timeLeft && room.status === 'ONGOING' && (
                            <div className="absolute bottom-4 right-4 bg-red-600/90 text-white px-6 py-3 rounded-2xl font-black text-2xl shadow-2xl backdrop-blur-md border border-white/20 animate-pulse">
                                ⏳ {timeLeft}
                            </div>
                        )}
                        <button
                            onClick={async () => {
                                try {
                                    if (isFavorite) {
                                        await api.delete(`/favorites/${room.id}`);
                                        setIsFavorite(false);
                                    } else {
                                        await api.post(`/favorites/${room.id}`);
                                        setIsFavorite(true);
                                    }
                                } catch (e) { console.error(e); }
                            }}
                            className={`absolute top-4 left-4 p-3 rounded-xl backdrop-blur-md border transition-all ${isFavorite ? 'bg-red-500 border-red-400 text-white' : 'bg-dark/50 border-white/20 text-white hover:bg-red-500'}`}
                        >
                            <svg className="w-6 h-6" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                        </button>
                    </div>
                    <div className="p-8 pb-10">
                        <h1 className="text-4xl font-black text-white mb-4 leading-tight">{room.title}</h1>
                        <p className="text-gray-400 text-lg whitespace-pre-line leading-relaxed mb-8 border-l-2 border-gray-700 pl-4">{room.description}</p>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-darker p-5 rounded-2xl border border-gray-800 shadow-inner">
                                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-1">Start Price</p>
                                <p className="text-2xl font-black text-white">₹{room.startPrice.toLocaleString()}</p>
                            </div>
                            <div className="bg-darker p-5 rounded-2xl border border-gray-800 shadow-inner">
                                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-1">Minimum Increment</p>
                                <p className="text-2xl font-black text-white">₹{room.incrementValue.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
                <div className="bg-dark p-8 rounded-3xl border border-gray-800 shadow-2xl text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full blur-[60px]"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/20 rounded-full blur-[60px]"></div>

                    <p className="text-sm text-gray-400 uppercase tracking-widest font-bold mb-3 relative z-10">Current Highlight Bid</p>
                    <div className="text-6xl sm:text-7xl font-black text-green-500 drop-shadow-lg mb-8 relative z-10 transition-all">₹{currentPrice.toLocaleString()}</div>

                    <div className="bg-darker/60 p-5 rounded-2xl border border-gray-800/80 inline-block mb-10 relative z-10 min-w-[280px] backdrop-blur-sm shadow-inner">
                        <p className="text-xs text-gray-500 uppercase font-bold mb-1 flex items-center justify-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                            Latest Bidder
                        </p>
                        <p className="text-xl font-bold text-white truncate px-4">{lastBidder}</p>
                    </div>

                    <div className="space-y-4 relative z-10 w-full px-4">
                        {room.status === 'ONGOING' && (
                            <button onClick={handleBid} className="w-full py-6 bg-gradient-to-br from-primary via-blue-600 to-indigo-700 hover:from-blue-600 hover:to-indigo-800 rounded-2xl text-3xl font-black text-white shadow-[0_0_50px_-10px_rgba(29,78,216,0.8)] transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3 border border-blue-400/30">
                                <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                BID ₹{((currentPrice || room.startPrice) + room.incrementValue).toLocaleString()}
                            </button>
                        )}

                        {user?.role === 'HOST' && room.host?.phone === user.phone && (
                            <div className="grid grid-cols-2 gap-3 pt-4">
                                {room.status === 'UPCOMING' && (
                                    <button onClick={() => api.put(`/host/auction/${room.id}/start`).then(() => window.location.reload())}
                                        className="col-span-2 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg transition-all">
                                        Start Auction Now
                                    </button>
                                )}
                                {room.status === 'ONGOING' && (
                                    <button onClick={() => api.put(`/host/auction/${room.id}/stop`).then(() => window.location.reload())}
                                        className="col-span-2 py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg transition-all">
                                        Stop Auction
                                    </button>
                                )}
                            </div>
                        )}

                        {room.status === 'ENDED' && lastBidder === user?.name && (
                            <div className="space-y-5 animate-fade-in w-full">
                                <div className="bg-accent/10 border-2 border-accent text-accent p-5 rounded-2xl font-black text-xl shadow-[0_0_30px_-5px_rgba(245,158,11,0.4)]">
                                    🎉 YOU WON THIS AUCTION! 🎉
                                </div>
                                <button onClick={handlePayment} className="w-full py-5 bg-accent hover:bg-yellow-600 text-darker rounded-2xl text-xl font-black shadow-lg transition-all hover:scale-105 active:scale-95 flex flex-col items-center leading-tight">
                                    <span>Pay 10% Advance Now</span>
                                    <span className="text-sm opacity-80 mt-1 font-bold">₹{(currentPrice * 0.1).toLocaleString()} Required</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-dark p-6 rounded-3xl border border-gray-800 shadow-xl overflow-hidden h-[340px] flex flex-col relative">
                    <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-800">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                            Live Updates
                        </h3>
                        <span className="text-xs bg-darker px-2 py-1 rounded text-gray-500 font-mono">{connected ? 'Connected' : 'Connecting...'}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-3 custom-scrollbar">
                        {messages.map((m, i) => (
                            <div key={i} className="flex justify-between items-center p-4 bg-darker/60 rounded-xl border border-gray-800/80 animate-slide-in backdrop-blur-md">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center font-bold text-gray-400 text-xs">{m.lastBidderName ? m.lastBidderName.substring(0, 2).toUpperCase() : 'UI'}</div>
                                    <span className="font-bold text-white text-sm">{m.lastBidderName}</span>
                                </div>
                                <span className="font-black text-green-400 text-lg drop-shadow-sm flex items-center gap-1">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                                    {m.currentPrice.toLocaleString()}
                                </span>
                            </div>
                        ))}
                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-gray-600 space-y-3 opacity-50">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                <p className="font-medium text-sm">Waiting for first bid...</p>
                            </div>
                        )}
                        <div id="scroll-anchor"></div>
                    </div>
                </div>

                {user?.role === 'HOST' && room?.host?.phone === user.phone && (
                    <div className="bg-dark p-6 rounded-3xl border border-gray-800 shadow-xl overflow-hidden h-[300px] flex flex-col relative">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            Participants ({participants.length})
                        </h3>
                        <div className="flex items-center gap-4 text-gray-400 mb-4 pb-4 border-b border-gray-800">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-dark border border-gray-200 dark:border-gray-800 flex items-center justify-center text-xs font-black text-primary">H</div>
                                <span className="text-sm font-bold flex items-center gap-1">
                                    {room.hostName}
                                    {room.hostVerified && <VerifiedBadge className="w-3.5 h-3.5" />}
                                </span>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-2 pr-3 custom-scrollbar">
                            {participants.map((p, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-darker rounded-2xl border border-gray-800 hover:border-primary/30 transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center font-black text-xs shadow-lg">
                                            {p.user?.name?.[0] || '?'}
                                        </div>
                                        <div>
                                            <p className="font-black text-sm text-white group-hover:text-primary transition-colors">{p.user?.name}</p>
                                            <div className="flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(34,197,94,0.5)]"></span>
                                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Active</span>
                                            </div>
                                        </div>
                                    </div>
                                    {p.user?.id !== JSON.parse(localStorage.getItem('user'))?.id && (
                                        <button
                                            onClick={() => setReportingUser(p.user)}
                                            className="opacity-0 group-hover:opacity-100 p-2 text-gray-500 hover:text-red-500 transition-all"
                                            title="Report User"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Chat Section */}
                <div className="bg-dark border border-gray-800 rounded-[2.5rem] p-8 flex flex-col h-[500px] shadow-2xl">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        💬 Room Chat
                    </h3>
                    <div className="flex-1 overflow-y-auto space-y-4 pr-3 mb-6 custom-scrollbar">
                        {chatMessages.map((m, i) => (
                            <div key={i} className={`flex flex-col ${m.sender?.id === user?.id ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[80%] p-4 rounded-3xl text-sm font-medium ${m.sender?.id === user?.id ? 'bg-primary text-white rounded-tr-none shadow-lg shadow-primary/20' : 'bg-darker text-gray-300 rounded-tl-none border border-gray-800'}`}>
                                    {m.content}
                                </div>
                                <span className="text-[10px] text-gray-600 font-bold uppercase mt-1 px-1">
                                    {m.sender?.name || 'User'} • {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>
                    <form onSubmit={handleSendMessage} className="relative group">
                        <input
                            type="text"
                            placeholder="Type a message..."
                            className="w-full pl-5 pr-14 py-4 bg-darker border border-gray-800 rounded-2xl text-white text-sm focus:border-primary focus:outline-none transition-all"
                            value={newMessage}
                            onChange={e => setNewMessage(e.target.value)}
                        />
                        <button type="submit" className="absolute right-2 top-2 p-2 bg-primary hover:bg-blue-600 text-white rounded-xl transition-all">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                        </button>
                    </form>
                </div>
            </div>

            {showZoom && (
                <ImageViewer
                    src={room.imageUrl ? `http://localhost:8080${room.imageUrl}` : 'https://images.unsplash.com/photo-1558981806-ec527fa84c39'}
                    onClose={() => setShowZoom(false)}
                />
            )}
            {reportingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fade-in">
                    <div className="bg-darker border border-gray-800 w-full max-w-md rounded-3xl p-8 shadow-2xl scale-110">
                        <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">Report User</h3>
                        <p className="text-gray-400 text-sm mb-6 font-bold">Reporting: <span className="text-primary">{reportingUser.name}</span></p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Reason</label>
                                <select
                                    value={reportReason}
                                    onChange={(e) => setReportReason(e.target.value)}
                                    className="w-full bg-dark border border-gray-800 rounded-xl px-4 py-3 text-white text-sm focus:border-primary outline-none transition-all"
                                >
                                    <option value="">Select a reason</option>
                                    <option value="SPAM">Spam or excessive bidding</option>
                                    <option value="HARASSMENT">Harassment in chat</option>
                                    <option value="FAKE_BID">Suspicious/Fake bidding</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={() => setReportingUser(null)}
                                    className="flex-1 py-4 bg-gray-800 text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-gray-700 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReport}
                                    disabled={!reportReason}
                                    className="flex-1 py-4 bg-red-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-600/20"
                                >
                                    Submit Report
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
