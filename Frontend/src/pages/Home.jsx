import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: '🌐',
      title: 'Real-Time Translation',
      description: 'Messages are instantly translated using advanced AI, ensuring smooth cross-language communication.'
    },
    {
      icon: '💬',
      title: 'Multiple Languages',
      description: 'Support for major global languages including English, Spanish, French, Hindi, Chinese, and more.'
    },
    {
      icon: '🔒',
      title: 'Secure & Private',
      description: 'End-to-end encrypted conversations with secure authentication and data protection.'
    },
    {
      icon: '🚀',
      title: 'Lightning Fast',
      description: 'Built with modern technology for instant message delivery and real-time communication.'
    },
    {
      icon: '👥',
      title: 'Group Chats',
      description: 'Create rooms and chat with multiple people across different languages simultaneously.'
    },
    {
      icon: '🎨',
      title: 'Beautiful Interface',
      description: 'Dark theme with purple and orange accents designed for comfortable long-term usage.'
    }
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-8 animate-fade-in-up">
            Break Language Barriers
            <span className="block gradient-text mt-4">
              In Real Time
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">
            Communicate seamlessly across languages with our AI-powered real-time translation chat. 
            Connect with anyone, anywhere, in any language with our beautiful dark interface.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            {user ? (
              <Link
                to="/chat"
                className="bg-linear-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 hover-lift"
              >
                <span className="flex items-center gap-2">
                  Start Chatting
                  <span>🚀</span>
                </span>
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="bg-linear-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 hover-lift"
                >
                  Get Started Free
                </Link>
                <Link
                  to="/login"
                  className="border border-purple-500 text-purple-400 hover:bg-purple-500/10 px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 hover:border-orange-500 hover:text-orange-400"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-3xl mx-auto">
            {[
              { number: '50+', label: 'Languages' },
              { number: '10k+', label: 'Users' },
              { number: '99.9%', label: 'Uptime' },
              { number: '24/7', label: 'Support' }
            ].map((stat, index) => (
              <div key={index} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover-lift hover:border-purple-500/30 transition-all duration-200">
                <div className="text-2xl font-bold gradient-text mb-2">{stat.number}</div>
                <div className="text-gray-400 text-lg">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gray-900/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-slide-in-left">
            <h2 className="text-4xl font-bold text-white mb-4">
              Amazing Features
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Everything you need for seamless cross-language communication
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-8 hover-lift hover:border-purple-500/30 transition-all duration-200 group animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-6 glow-dual group-hover:hover-glow">
                  <span className="text-2xl">{feature.icon}</span>
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-purple-900/10">
        <div className="max-w-4xl mx-auto text-center animate-zoom-in">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Start Chatting?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of users already breaking language barriers with our platform.
          </p>
          {!user && (
            <Link
              to="/register"
              className="bg-linear-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 hover-lift inline-flex items-center gap-2"
            >
              <span>Create Free Account</span>
              <span>✨</span>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;