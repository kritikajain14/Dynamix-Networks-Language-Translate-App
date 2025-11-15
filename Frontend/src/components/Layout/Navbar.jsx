import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="glass-effect border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-4 group">
              <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center glow-dual hover-scale">
                <span className="text-white font-bold text-lg gradient-text">TC</span>
              </div>
              <div className="flex flex-col">
                <span className="text-white font-bold text-xl gradient-text">
                  TranslatorChat
                </span>
                <div className="h-1 w-0 group-hover:w-full bg-purple-500 transition-all duration-500 rounded-full mt-1"></div>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-2">
            <Link 
              to="/" 
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                isActiveRoute('/') 
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                  : 'text-gray-300 hover:text-white hover:bg-gray-800'
              }`}
            >
              Home
            </Link>
            
            {user && (
              <Link 
                to="/chat" 
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  isActiveRoute('/chat') 
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800'
                }`}
              >
                Chat
              </Link>
            )}
          </div>

          {/* User Section */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="text-right hidden sm:block">
                  <p className="text-white font-medium">{user.username}</p>
                  <p className="text-gray-400 text-sm capitalize">{user.preferredLanguage}</p>
                </div>
                <div className="relative">
                  <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center border border-purple-500/30 hover-scale">
                    <span className="text-white font-bold text-sm">
                      {user.username?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-black absolute -bottom-1 -right-1"></div>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-linear-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/login" 
                  className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 border border-gray-700 hover:border-purple-500"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="bg-linear-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;