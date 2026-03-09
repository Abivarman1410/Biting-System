import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import HostDashboard from './pages/HostDashboard';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AuctionRoomView from './pages/AuctionRoomView';
import CreateRoom from './pages/CreateRoom';
import Explore from './pages/Explore';
import Navbar from './components/Navbar';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" />;
    if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
    return children;
};

function AppRoutes() {
    return (
        <div className="min-h-screen flex flex-col bg-white dark:bg-darker text-gray-900 dark:text-slate-200 transition-colors duration-300">
            <Navbar />
            <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/explore" element={<Explore />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/room/create" element={
                        <ProtectedRoute allowedRoles={['HOST', 'ADMIN']}>
                            <CreateRoom />
                        </ProtectedRoute>
                    } />
                    <Route path="/room/:roomId" element={
                        <ProtectedRoute allowedRoles={['USER', 'HOST', 'ADMIN']}>
                            <AuctionRoomView />
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/host" element={
                        <ProtectedRoute allowedRoles={['HOST', 'ADMIN']}>
                            <HostDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/user" element={
                        <ProtectedRoute allowedRoles={['USER', 'HOST', 'ADMIN']}>
                            <UserDashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/dashboard/admin" element={
                        <ProtectedRoute allowedRoles={['ADMIN']}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    } />
                </Routes>
            </main>
        </div>
    );
}

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <AppRoutes />
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
