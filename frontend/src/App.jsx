// /frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Login from './components/Auth/Login';
import OAuthCallback from './components/Auth/OAuthCallback';

// Backend URL
import { API_BASE_URL } from './config/api';
window.BACKEND_URL = API_BASE_URL;

// Services
import { bookingService } from './services/bookingService';

// Warehouse Components
import WarehouseList from './components/Warehouse/WarehouseList';
import WarehouseForm from './components/Warehouse/WarehouseForm';
import WarehouseDetails from './components/Warehouse/WarehouseDetails';

// Booking Components
import BookingList from './components/Booking/BookingList';

// Payment Components
import PaymentSuccess from './components/Payment/PaymentSuccess';
import PaymentFailure from './components/Payment/PaymentFailure';

// Simple Navbar Component
const Navbar = () => {
  const [showLogin, setShowLogin] = useState(false);
  const navigate = useNavigate();

  const handleListWarehouseClick = () => {
    setShowLogin(true);
  };

  return (
    <>
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold text-blue-600">
                WarehouseHub
              </Link>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleListWarehouseClick}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Admin Login
              </button>
            </div>
          </div>
        </div>
      </nav>

      {showLogin && (
        <Login
          onClose={() => setShowLogin(false)}
          onSwitchToRegister={() => {}}
        />
      )}
    </>
  );
};

// Simple Home Component
const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Find the Perfect Warehouse for Your Business
          </h1>
          <p className="text-xl text-gray-600">
            Connect with warehouse owners and book storage space with ease
          </p>
        </div>
        <WarehouseList title="Available Warehouses" showMyWarehouses={false} />
      </div>
    </div>
  );
};


// User Dashboard Layout
const UserLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link to="/user/dashboard" className="text-2xl font-bold text-blue-600">
                WarehouseHub
              </Link>
              <div className="flex space-x-6">
                <Link to="/user/dashboard" className="text-gray-700 hover:text-blue-600">
                  Dashboard
                </Link>
                <Link to="/user/warehouses" className="text-gray-700 hover:text-blue-600">
                  All Warehouses
                </Link>
                <Link to="/user/bookings" className="text-gray-700 hover:text-blue-600">
                  All Bookings
                </Link>
              </div>
            </div>
            <div>
              <button 
                onClick={handleLogout}
                className="text-gray-700 hover:text-red-600 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      <main>
        <Routes>
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="warehouses">
            <Route index element={<WarehouseList title="All Warehouses" showMyWarehouses={true} />} />
            <Route path="new" element={<WarehouseForm />} />
            <Route path=":id" element={<WarehouseDetails />} />
            <Route path=":id/edit" element={<WarehouseForm />} />
          </Route>
          <Route path="bookings" element={<BookingList />} />
        </Routes>
      </main>
    </div>
  );
};

// Professional User Dashboard
const UserDashboard = () => {
  const [stats, setStats] = useState({
    totalWarehouses: 0,
    totalBookings: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Fetch warehouses count
      const warehousesUrl = window.BACKEND_URL ? 
        `${window.BACKEND_URL}/warehouses` : 
        'http://localhost:8080/api/warehouses';
      const warehousesResponse = await fetch(warehousesUrl);
      const warehousesData = await warehousesResponse.json();
      
      // Use the same booking service as BookingList component
      const bookingsResponse = await bookingService.getBookings();
      
      if (warehousesData.success && bookingsResponse.success) {
        setStats({
          totalWarehouses: warehousesData.pagination?.total || warehousesData.warehouses?.length || 0,
          totalBookings: bookingsResponse.bookings?.length || 0
        });
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };


  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Welcome back, Admin</h1>
            </div>
            <Link
              to="/user/warehouses/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Warehouse
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Warehouses</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{loading ? '...' : stats.totalWarehouses}</p>
                <p className="text-xs text-gray-500 mt-1">Properties managed by you</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
          </div>
          
          <div className="col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{loading ? '...' : stats.totalBookings}</p>
                <p className="text-xs text-gray-500 mt-1">All booking requests</p>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions - Horizontal Layout */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/user/warehouses/new"
              className="flex items-center justify-center p-4 rounded-lg hover:bg-gray-50 transition-colors group border border-gray-200 hover:border-blue-300"
            >
              <div className="text-center">
                <div className="bg-blue-100 p-3 rounded-lg group-hover:bg-blue-200 transition-colors mx-auto mb-3 w-fit">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Add New Warehouse</span>
              </div>
            </Link>

            <Link
              to="/user/warehouses"
              className="flex items-center justify-center p-4 rounded-lg hover:bg-gray-50 transition-colors group border border-gray-200 hover:border-purple-300"
            >
              <div className="text-center">
                <div className="bg-purple-100 p-3 rounded-lg group-hover:bg-purple-200 transition-colors mx-auto mb-3 w-fit">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Manage Warehouses</span>
              </div>
            </Link>

            <Link
              to="/user/bookings"
              className="flex items-center justify-center p-4 rounded-lg hover:bg-gray-50 transition-colors group border border-gray-200 hover:border-green-300"
            >
              <div className="text-center">
                <div className="bg-green-100 p-3 rounded-lg group-hover:bg-green-200 transition-colors mx-auto mb-3 w-fit">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">View Bookings</span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router basename="/warehouse-booking">
      <div className="App">
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/"
              element={
                <>
                  <Navbar />
                  <HomePage />
                </>
              }
            />
            
            <Route
              path="/warehouse-details/:id"
              element={
                <>
                  <Navbar />
                  <WarehouseDetails />
                </>
              }
            />

            {/* OAuth Routes */}
            <Route path="/auth/success" element={<OAuthCallback />} />
            <Route path="/auth/error" element={<OAuthCallback />} />
            
            {/* Payment Routes */}
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/payment-failure" element={<PaymentFailure />} />

            {/* Protected User Routes */}
            <Route
              path="/user/*"
              element={
                <ProtectedRoute>
                  <UserLayout />
                </ProtectedRoute>
              }
            />

            {/* Redirect unknown routes */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </div>
    </Router>
  );
}

export default App;