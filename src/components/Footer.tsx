import React from 'react';
import { Calendar, Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-2 rounded-lg">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold">EventRSVP</span>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Streamline your event management with our easy-to-use RSVP system. 
              Collect guest information and manage payments effortlessly.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Event Details */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Event Details</h3>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li className="flex items-start space-x-2">
                <Calendar className="h-4 w-4 mt-1 flex-shrink-0" />
                <span>February 14, 2026 | Saturday</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" />
                <span>Grand Ballroom, Manila Hotel, One Rizal Park, Manila</span>
              </li>
              <li>
                <span className="text-white font-medium">Dress Code:</span> Formal/Semi-Formal
              </li>
              <li>
                <span className="text-white font-medium">Registration Fee:</span> PHP 2,500
              </li>
            </ul>
          </div>

          {/* Payment Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Payment Information</h3>
            <div className="space-y-3 text-gray-400 text-sm">
              <div>
                <p className="text-white font-medium">GCash</p>
                <p>0917-123-4567</p>
                <p>Juan Dela Cruz</p>
              </div>
              <div>
                <p className="text-white font-medium">Bank Transfer</p>
                <p>BDO Savings Account</p>
                <p>Account #: 1234-5678-9012</p>
                <p>Juan Dela Cruz</p>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-gray-400 text-sm">
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <a href="mailto:events@example.com" className="hover:text-white transition-colors">
                  events@example.com
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <a href="tel:+639171234567" className="hover:text-white transition-colors">
                  +63 917 123 4567
                </a>
              </li>
            </ul>
            <div className="mt-4 p-4 bg-gray-800 rounded-lg">
              <p className="text-xs text-gray-400">
                For inquiries and concerns, please contact us during office hours (9AM - 5PM, Mon-Fri).
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-8 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} EventRSVP. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
