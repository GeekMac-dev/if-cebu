import React, { useState, useRef } from 'react';
import Header from './Header';
import HeroSection from './HeroSection';
import RSVPForm from './RSVPForm';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';
import ChangePassword from './ChangePassword';
import Footer from './Footer';

type View = 'home' | 'admin-login' | 'admin-dashboard' | 'change-password';

interface Admin {
  id: string;
  username: string;
  must_change_password: boolean;
}

const AppLayout: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [admin, setAdmin] = useState<Admin | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLogin = (adminData: Admin) => {
    setAdmin(adminData);
    if (adminData.must_change_password) {
      setCurrentView('change-password');
    } else {
      setCurrentView('admin-dashboard');
    }
  };

  const handlePasswordChanged = () => {
    if (admin) {
      setAdmin({ ...admin, must_change_password: false });
    }
    setCurrentView('admin-dashboard');
  };

  const handleLogout = () => {
    setAdmin(null);
    setCurrentView('home');
  };

  const handleHomeClick = () => {
    setCurrentView('home');
  };

  const handleAdminClick = () => {
    if (admin) {
      setCurrentView('admin-dashboard');
    } else {
      setCurrentView('admin-login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Header
        isAdmin={!!admin}
        onAdminClick={handleAdminClick}
        onLogout={handleLogout}
        onHomeClick={handleHomeClick}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <>
            <HeroSection onRsvpClick={scrollToForm} />
            
            {/* Features Section */}
            <section className="py-16 bg-gray-100">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Attend?</h2>
                  <p className="text-gray-600 max-w-2xl mx-auto">
                    Experience an evening filled with entertainment, networking opportunities, and memorable moments.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-white rounded-xl shadow-md p-8 text-center hover:shadow-lg transition-shadow">
                    <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Networking</h3>
                    <p className="text-gray-600">
                      Connect with industry leaders, professionals, and like-minded individuals.
                    </p>
                  </div>

                  <div className="bg-white rounded-xl shadow-md p-8 text-center hover:shadow-lg transition-shadow">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Live Entertainment</h3>
                    <p className="text-gray-600">
                      Enjoy performances from top artists and live music throughout the evening.
                    </p>
                  </div>

                  <div className="bg-white rounded-xl shadow-md p-8 text-center hover:shadow-lg transition-shadow">
                    <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Exclusive Prizes</h3>
                    <p className="text-gray-600">
                      Participate in raffles and win exciting prizes and giveaways.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Event Schedule */}
            <section className="py-16 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">Event Schedule</h2>
                  <p className="text-gray-600">Here's what to expect on the big day</p>
                </div>

                <div className="max-w-3xl mx-auto">
                  <div className="space-y-6">
                    {[
                      { time: '5:30 PM', event: 'Registration & Cocktails', desc: 'Check-in and enjoy welcome drinks' },
                      { time: '6:00 PM', event: 'Opening Ceremony', desc: 'Welcome remarks and program overview' },
                      { time: '6:30 PM', event: 'Dinner Service', desc: 'Fine dining experience with live music' },
                      { time: '7:30 PM', event: 'Keynote Speaker', desc: 'Inspiring talk from our special guest' },
                      { time: '8:00 PM', event: 'Awards Ceremony', desc: 'Recognition of outstanding achievements' },
                      { time: '9:00 PM', event: 'Entertainment & Dancing', desc: 'Live band performance and social hour' },
                      { time: '11:00 PM', event: 'Raffle Draw & Closing', desc: 'Grand prizes and farewell' },
                    ].map((item, index) => (
                      <div key={index} className="flex items-start space-x-4 group">
                        <div className="flex-shrink-0 w-24 text-right">
                          <span className="text-indigo-600 font-bold">{item.time}</span>
                        </div>
                        <div className="flex-shrink-0 relative">
                          <div className="w-4 h-4 bg-indigo-600 rounded-full group-hover:scale-125 transition-transform"></div>
                          {index < 6 && (
                            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-0.5 h-16 bg-indigo-200"></div>
                          )}
                        </div>
                        <div className="flex-1 pb-8">
                          <h4 className="font-bold text-gray-900">{item.event}</h4>
                          <p className="text-gray-600 text-sm">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* RSVP Form Section */}
            <section ref={formRef} className="py-16 bg-gray-100" id="rsvp-form">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">Reserve Your Spot</h2>
                  <p className="text-gray-600 max-w-2xl mx-auto">
                    Complete the form below and upload your payment receipt to confirm your attendance.
                  </p>
                </div>
                <RSVPForm />
              </div>
            </section>

            {/* FAQ Section */}
            <section className="py-16 bg-white">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      q: 'What is the registration fee?',
                      a: 'The registration fee is PHP 2,500 per person, which includes dinner, drinks, and entertainment.'
                    },
                    {
                      q: 'How do I pay for my registration?',
                      a: 'You can pay via GCash or bank transfer. Please upload your proof of payment when submitting the RSVP form.'
                    },
                    {
                      q: 'Can I bring a plus one?',
                      a: 'Yes! Each guest needs to submit a separate RSVP form with their own payment.'
                    },
                    {
                      q: 'What is the dress code?',
                      a: 'The dress code is formal or semi-formal attire. Gentlemen are encouraged to wear suits or barong, and ladies may wear cocktail dresses or formal gowns.'
                    },
                    {
                      q: 'Is parking available?',
                      a: 'Yes, complimentary valet parking is available at the Manila Hotel for all event guests.'
                    },
                    {
                      q: 'What if I need to cancel my registration?',
                      a: 'Cancellations made before February 7, 2026 are eligible for a full refund. Please contact us via email for cancellation requests.'
                    }
                  ].map((faq, index) => (
                    <details key={index} className="group bg-gray-50 rounded-xl overflow-hidden">
                      <summary className="flex items-center justify-between p-6 cursor-pointer hover:bg-gray-100 transition-colors">
                        <span className="font-semibold text-gray-900">{faq.q}</span>
                        <svg className="h-5 w-5 text-gray-500 group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </summary>
                      <div className="px-6 pb-6 text-gray-600">
                        {faq.a}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {currentView === 'admin-login' && (
          <AdminLogin 
            onLogin={handleLogin} 
            onBack={() => setCurrentView('home')} 
          />
        )}

        {currentView === 'change-password' && admin && (
          <ChangePassword 
            username={admin.username} 
            onSuccess={handlePasswordChanged} 
          />
        )}

        {currentView === 'admin-dashboard' && (
          <AdminDashboard />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AppLayout;
