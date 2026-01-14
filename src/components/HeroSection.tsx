import React from 'react';
import { Calendar, MapPin, Clock, Users, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  onRsvpClick: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onRsvpClick }) => {
  return (
    <div className="relative overflow-hidden">
      {/* Background with gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1920&q=80')] bg-cover bg-center opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500/30 rounded-full blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-8">
            <Sparkles className="h-4 w-4 text-yellow-400" />
            <span className="text-white/90 text-sm font-medium">You're Invited!</span>
          </div>

          {/* Main heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white mb-6 tracking-tight">
            <span className="block">Anniversary</span>
            <span className="block bg-gradient-to-r from-yellow-200 via-pink-200 to-purple-200 bg-clip-text text-transparent">
              Celebration 2026
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-10">
            Join us for an unforgettable evening of celebration, networking, and entertainment. 
            Reserve your spot today and be part of this extraordinary event.
          </p>

          {/* Event details cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mb-10">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4">
              <Calendar className="h-6 w-6 text-pink-300 mx-auto mb-2" />
              <p className="text-white font-semibold">February 14, 2026</p>
              <p className="text-white/60 text-sm">Saturday</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4">
              <Clock className="h-6 w-6 text-purple-300 mx-auto mb-2" />
              <p className="text-white font-semibold">6:00 PM onwards</p>
              <p className="text-white/60 text-sm">Cocktails at 5:30 PM</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4">
              <MapPin className="h-6 w-6 text-indigo-300 mx-auto mb-2" />
              <p className="text-white font-semibold">Grand Ballroom</p>
              <p className="text-white/60 text-sm">Manila Hotel</p>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={onRsvpClick}
            className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full overflow-hidden shadow-2xl hover:shadow-pink-500/25 transition-all duration-300 hover:scale-105"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></span>
            <span className="relative flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>RSVP Now</span>
            </span>
          </button>

          <p className="text-white/50 text-sm mt-4">Limited seats available. Registration closes February 7, 2026</p>
        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="#f3f4f6"
          />
        </svg>
      </div>
    </div>
  );
};

export default HeroSection;
