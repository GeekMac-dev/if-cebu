import React from 'react';
import { Calendar, Users, LogIn, LogOut, Settings } from 'lucide-react';

interface HeaderProps {
  isAdmin: boolean;
  onAdminClick: () => void;
  onLogout?: () => void;
  onHomeClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ isAdmin, onAdminClick, onLogout, onHomeClick }) => {
  return (
    <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={onHomeClick}
          >
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl group-hover:bg-white/30 transition-all">
              <Calendar className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">EventRSVP</h1>
              <p className="text-xs text-white/80">Manage your guest list</p>
            </div>
          </div>
          
          <nav className="flex items-center space-x-4">
            {!isAdmin ? (
              <button
                onClick={onAdminClick}
                className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-lg transition-all duration-200 border border-white/20"
              >
                <LogIn className="h-4 w-4" />
                <span className="font-medium">Admin Login</span>
              </button>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-lg">
                  <Settings className="h-4 w-4" />
                  <span className="font-medium">Admin Panel</span>
                </div>
                <button
                  onClick={onLogout}
                  className="flex items-center space-x-2 bg-red-500/80 hover:bg-red-500 text-white px-4 py-2 rounded-lg transition-all duration-200"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
