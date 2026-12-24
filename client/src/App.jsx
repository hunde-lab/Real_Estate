import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { FavoritesProvider } from './context/FavoritesContext';

// Components & Layout
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import HomePage from './pages/public/HomePage';
import ProjectsPage from './pages/public/ProjectsPage';
import ProjectDetailPage from './pages/public/ProjectDetailPage';
import UnitDetailPage from './pages/public/UnitDetailPage';
import HousesVillasPage from './pages/public/HousesVillasPage';
import HouseDetailPage from './pages/public/HouseDetailPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import CustomerFavorites from './pages/customer/CustomerFavorites';
import CustomerInquiries from './pages/customer/CustomerInquiries';
import CustomerProfile from './pages/customer/CustomerProfile';

// Staff & Admin Pages
import AgentDashboard from './pages/agent/AgentDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminSettings from './pages/admin/AdminSettings';
import AdminReports from './pages/admin/AdminReports';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CurrencyProvider>
          <FavoritesProvider>
            <div className="min-h-screen flex flex-col bg-estate-light text-slate-800 antialiased font-sans">
              <Navbar />
              
              <main className="flex-1">
                <Routes>
                  {/* Public Customer Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:id" element={<ProjectDetailPage />} />
                  <Route path="/units/:id" element={<UnitDetailPage />} />
                  <Route path="/houses-villas" element={<HousesVillasPage />} />
                  <Route path="/houses-villas/:id" element={<HouseDetailPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />

                  {/* Auth Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Customer Protected Routes */}
                  <Route 
                    path="/dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={['CUSTOMER', 'AGENT', 'PROPERTY_MANAGER', 'ADMIN']}>
                        <CustomerDashboard />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/dashboard/favorites" 
                    element={
                      <ProtectedRoute allowedRoles={['CUSTOMER', 'AGENT', 'PROPERTY_MANAGER', 'ADMIN']}>
                        <CustomerFavorites />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/dashboard/inquiries" 
                    element={
                      <ProtectedRoute allowedRoles={['CUSTOMER', 'AGENT', 'PROPERTY_MANAGER', 'ADMIN']}>
                        <CustomerInquiries />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/dashboard/profile" 
                    element={
                      <ProtectedRoute allowedRoles={['CUSTOMER', 'AGENT', 'PROPERTY_MANAGER', 'ADMIN']}>
                        <CustomerProfile />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Sales Agent Workspace */}
                  <Route 
                    path="/agent/dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={['AGENT', 'PROPERTY_MANAGER', 'ADMIN']}>
                        <AgentDashboard />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Property Manager Workspace */}
                  <Route 
                    path="/manager/dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={['PROPERTY_MANAGER', 'ADMIN']}>
                        <ManagerDashboard />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Super Admin Workspace */}
                  <Route 
                    path="/admin/dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={['ADMIN']}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin/users" 
                    element={
                      <ProtectedRoute allowedRoles={['ADMIN']}>
                        <AdminUsers />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin/settings" 
                    element={
                      <ProtectedRoute allowedRoles={['ADMIN']}>
                        <AdminSettings />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/admin/reports" 
                    element={
                      <ProtectedRoute allowedRoles={['ADMIN', 'PROPERTY_MANAGER']}>
                        <AdminReports />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Catch-all redirect to Home */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>

              <Footer />
            </div>
          </FavoritesProvider>
        </CurrencyProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
