import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Building2, Home, Compass, Phone, Mail, User, Heart, 
  LogOut, Menu, X, Shield, Briefcase, ChevronDown, CheckCircle2 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useFavorites } from '../../context/FavoritesContext';

const Navbar = () => {
  const { user, isAuthenticated, logout, isStaff, isAgent, isManager, isAdmin } = useAuth();
  const { settings } = useCurrency();
  const { favoritesCount } = useFavorites();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
      {/* Top Utility Bar */}
      <div className="bg-estate-dark text-slate-300 text-xs py-2 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-estate-gold" />
              {settings.contact_phone || '+251 911 234 567'}
            </span>
            <span className="hidden md:flex items-center gap-1.5 text-slate-300">
              <Mail className="w-3.5 h-3.5 text-estate-gold" />
              {settings.contact_email || 'sales@apexrealestate.com'}
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span className="hidden sm:inline">Mon - Sat: 8:30 AM - 5:30 PM</span>
            <span className="text-estate-gold font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Direct Developer Pricing
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-estate-dark to-slate-800 flex items-center justify-center text-white shadow-md shadow-slate-900/10 group-hover:scale-105 transition-transform">
            <Building2 className="w-5 h-5 text-estate-gold" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-estate-dark block font-serif-title leading-tight">
              APEX <span className="text-estate-gold font-sans font-semibold text-sm tracking-wider uppercase">Real Estate</span>
            </span>
            <span className="text-[10px] uppercase tracking-widest text-slate-600 block font-medium">Developments & Living</span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-700">
          <Link 
            to="/" 
            className={`transition-colors hover:text-estate-gold ${isActive('/') ? 'text-estate-gold font-semibold' : ''}`}
          >
            Home
          </Link>
          <Link 
            to="/projects" 
            className={`transition-colors hover:text-estate-gold ${isActive('/projects') ? 'text-estate-gold font-semibold' : ''}`}
          >
            Projects & Buildings
          </Link>
          <Link 
            to="/houses-villas" 
            className={`transition-colors hover:text-estate-gold ${isActive('/houses-villas') ? 'text-estate-gold font-semibold' : ''}`}
          >
            Houses & Villas
          </Link>
          <Link 
            to="/about" 
            className={`transition-colors hover:text-estate-gold ${isActive('/about') ? 'text-estate-gold font-semibold' : ''}`}
          >
            About Us
          </Link>
          <Link 
            to="/contact" 
            className={`transition-colors hover:text-estate-gold ${isActive('/contact') ? 'text-estate-gold font-semibold' : ''}`}
          >
            Contact
          </Link>
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden lg:flex items-center gap-4">
          {/* Favorites Counter */}
          <Link
            to="/dashboard/favorites"
            className="relative p-2 text-slate-600 hover:text-rose-500 hover:bg-slate-50 rounded-full transition-colors"
            title="Saved Properties"
          >
            <Heart className="w-5 h-5" />
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {favoritesCount}
              </span>
            )}
          </Link>

          {/* User Auth Controls */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all text-sm font-medium text-slate-800"
              >
                <div className="w-7 h-7 rounded-full bg-slate-100 text-estate-dark flex items-center justify-center font-bold text-xs">
                  {user.full_name?.charAt(0) || 'U'}
                </div>
                <span className="max-w-[120px] truncate">{user.full_name}</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {/* User Dropdown */}
              {userDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2"
                  onMouseLeave={() => setUserDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Signed in as</p>
                    <p className="text-sm font-semibold text-slate-800 truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {user.role}
                    </span>
                  </div>

                  {/* Customer Links */}
                  {user.role === 'CUSTOMER' && (
                    <>
                      <Link
                        to="/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <User className="w-4 h-4 text-slate-400" /> Customer Overview
                      </Link>
                      <Link
                        to="/dashboard/inquiries"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <Briefcase className="w-4 h-4 text-slate-400" /> My Inquiries
                      </Link>
                      <Link
                        to="/dashboard/favorites"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <Heart className="w-4 h-4 text-slate-400" /> Saved Favorites
                      </Link>
                    </>
                  )}

                  {/* Staff Portal Link */}
                  {isStaff && (
                    <Link
                      to={isAdmin ? '/admin/dashboard' : isManager ? '/manager/dashboard' : '/agent/dashboard'}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-estate-gold hover:bg-estate-gold/10"
                    >
                      <Shield className="w-4 h-4 text-estate-gold" /> Staff Workspace
                    </Link>
                  )}

                  <div className="border-t border-slate-100 mt-1"></div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 text-left"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-estate-gold transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-estate-dark hover:bg-slate-800 rounded-lg shadow-sm transition-all hover:shadow"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/dashboard/favorites"
            className="relative p-2 text-slate-600 hover:text-rose-500"
          >
            <Heart className="w-5 h-5" />
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {favoritesCount}
              </span>
            )}
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-4 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-800 hover:text-estate-gold"
          >
            Home
          </Link>
          <Link
            to="/projects"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-800 hover:text-estate-gold"
          >
            Projects & Buildings
          </Link>
          <Link
            to="/houses-villas"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-800 hover:text-estate-gold"
          >
            Houses & Villas
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-800 hover:text-estate-gold"
          >
            About Us
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-base font-medium text-slate-800 hover:text-estate-gold"
          >
            Contact
          </Link>

          <div className="border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="text-sm font-semibold text-slate-900">{user.full_name} ({user.role})</div>
                {user.role === 'CUSTOMER' && (
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 text-sm text-slate-600 hover:text-estate-gold"
                  >
                    Customer Dashboard
                  </Link>
                )}
                {isStaff && (
                  <Link
                    to={isAdmin ? '/admin/dashboard' : isManager ? '/manager/dashboard' : '/agent/dashboard'}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 text-sm font-semibold text-estate-gold"
                  >
                    Staff Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="block w-full text-left py-1.5 text-sm text-rose-600 font-medium"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-sm font-medium border border-slate-300 rounded-lg text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 text-sm font-semibold bg-estate-dark text-white rounded-lg shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
