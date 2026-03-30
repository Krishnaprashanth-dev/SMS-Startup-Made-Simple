import React from 'react';
import { Link } from 'react-router-dom';
import { Rocket, Zap, Users, BarChart3, Shield, Globe } from 'lucide-react';
import { motion } from 'motion/react';

export function Landing() {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="text-center space-y-8 pt-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          <h1 className="text-6xl md:text-7xl font-extrabold text-gray-900 tracking-tight">
            Your AI <span className="text-indigo-600">Co-Founder</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Startup Made Simple (SMS) is the ultimate platform for founders to track progress, 
            get AI-powered feedback, and find the perfect collaboration partners.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="flex justify-center gap-4"
        >
          <Link
            to="/auth"
            className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all hover:-translate-y-1"
          >
            Launch Your Startup
          </Link>
          <button className="px-8 py-4 bg-white text-gray-900 border-2 border-gray-100 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all">
            See How It Works
          </button>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="grid md:grid-cols-3 gap-8">
        {[
          {
            icon: Zap,
            title: "AI Idea Analysis",
            desc: "Get instant, objective feedback on your startup idea with detailed risk and potential scores."
          },
          {
            icon: BarChart3,
            title: "Progress Tracking",
            desc: "Log weekly updates and watch your growth through beautiful data visualizations."
          },
          {
            icon: Users,
            title: "Smart Matching",
            desc: "Connect with startups in similar industries or stages to collaborate and grow together."
          }
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-6">
              <feature.icon size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
            <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Stats Section */}
      <section className="bg-indigo-600 rounded-[40px] p-12 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="relative z-10 grid md:grid-cols-3 gap-12 text-center">
          <div>
            <div className="text-5xl font-bold mb-2">500+</div>
            <div className="text-indigo-100 font-medium">Startups Launched</div>
          </div>
          <div>
            <div className="text-5xl font-bold mb-2">10k+</div>
            <div className="text-indigo-100 font-medium">Weekly Updates</div>
          </div>
          <div>
            <div className="text-5xl font-bold mb-2">98%</div>
            <div className="text-indigo-100 font-medium">Founder Satisfaction</div>
          </div>
        </div>
      </section>
    </div>
  );
}
