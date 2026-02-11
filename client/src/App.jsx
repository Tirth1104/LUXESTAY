import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import BackButton from './components/BackButton';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';

import RoomList from './pages/RoomList';
import RoomDetails from './pages/RoomDetails';
import AdminRooms from './pages/AdminRooms';
import RoomForm from './pages/RoomForm';

import BookingForm from './pages/BookingForm';
import MyBookings from './pages/MyBookings';
import AdminBookings from './pages/AdminBookings';

import Profile from './pages/Profile';
import About from './pages/About';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';

import ScrollToTop from './components/ScrollToTop';
import PageTransition from './components/PageTransition';

import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';

function App() {
  const location = useLocation();

  return (
    <AuthProvider>
      <LanguageProvider>
        <ThemeProvider>
          <div className="min-h-screen bg-gray-50 dark:bg-background text-gray-900 dark:text-foreground transition-colors duration-300">
            <ScrollToTop />
            <Navbar />
            <BackButton />
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname}>
                <Route path="/" element={<PageTransition><Home /></PageTransition>} />
                <Route path="/about" element={<PageTransition><About /></PageTransition>} />
                <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
                <Route path="/register" element={<PageTransition><Register /></PageTransition>} />
                <Route path="/rooms" element={<PageTransition><RoomList /></PageTransition>} />
                <Route path="/rooms/:id" element={<PageTransition><RoomDetails /></PageTransition>} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
                  <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />
                  <Route path="/bookings/:roomId" element={<PageTransition><BookingForm /></PageTransition>} />
                  <Route path="/my-bookings" element={<MyBookings />} />
                </Route>

                {/* Admin/Staff Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin', 'staff']} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/users" element={<AdminUsers />} />
                  <Route path="/admin/rooms" element={<PageTransition><AdminRooms /></PageTransition>} />
                  <Route path="/admin/rooms/new" element={<PageTransition><RoomForm /></PageTransition>} />
                  <Route path="/admin/rooms/:id/edit" element={<PageTransition><RoomForm /></PageTransition>} />
                  <Route path="/admin/bookings" element={<PageTransition><AdminBookings /></PageTransition>} />
                </Route>
              </Routes>
            </AnimatePresence>
          </div>
        </ThemeProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
