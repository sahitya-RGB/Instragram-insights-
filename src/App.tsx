/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Instagram, 
  Search, 
  Users, 
  Clock, 
  ChevronRight, 
  RefreshCcw, 
  Eye, 
  ShieldCheck,
  Activity,
  UserCheck
} from 'lucide-react';
import { supabase } from './lib/supabase';

type Step = 'form' | 'loading' | 'result';

interface ProfileData {
  username: string;
  viewerName: string;
  relationship: string;
  timeRange: string;
}

interface FakeViewer {
  name: string;
  relationship: string;
  timestamp: string;
  views: number;
}

export default function App() {
  const [step, setStep] = useState<Step>('form');
  const [formData, setFormData] = useState<ProfileData>({
    username: '',
    viewerName: '',
    relationship: 'Friend',
    timeRange: 'Last 24h',
  });
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [totalViews, setTotalViews] = useState(0);
  const [fakeViewers, setFakeViewers] = useState<FakeViewer[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const loadingMessages = [
    "Initializing secure connection...",
    "Analyzing follower network...",
    "Decrypting activity logs...",
    "Scanning profile interactions...",
    "Tracking recent visits...",
    "Cross-referencing metadata...",
    "Finalizing insights report..."
  ];

  const relationships = ['Friend', 'Crush', 'GF/BF', 'Family', 'Ex', 'Other'];
  const timeRanges = ['Last 24h', 'Last 7 days', 'Last 30 days'];

  // Generate random fake data when moving to results
  const generateResults = () => {
    const views = Math.floor(Math.random() * (300 - 50 + 1)) + 50;
    setTotalViews(views);

    const names = [
      formData.viewerName,
      'alex_smith', 'sarah.j', 'mike_ross', 'emma_w', 'david_k', 
      'lisa_m', 'ryan_p', 'jessica_v', 'chris_t', 'olivia_h'
    ];

    const count = Math.floor(Math.random() * 4) + 3; // 3 to 6 entries
    const viewers: FakeViewer[] = [];
    
    // Always include the "Viewer Name" provided by the user as the top result
    viewers.push({
      name: formData.viewerName,
      relationship: formData.relationship,
      timestamp: '2 minutes ago',
      views: Math.floor(Math.random() * 15) + 5
    });

    for (let i = 1; i < count; i++) {
      const randomName = names[Math.floor(Math.random() * names.length)];
      if (viewers.some(v => v.name === randomName)) continue;

      const randomRel = relationships[Math.floor(Math.random() * relationships.length)];
      const times = ['15m ago', '1h ago', '3h ago', '5h ago', 'Yesterday', '2 days ago'];
      const randomTime = times[Math.floor(Math.random() * times.length)];
      
      viewers.push({
        name: randomName,
        relationship: randomRel,
        timestamp: randomTime,
        views: Math.floor(Math.random() * 10) + 1
      });
    }

    setFakeViewers(viewers);
  };

  const handleStartScan = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.viewerName) return;
    
    setIsSaving(true);
    try {
      // Save to Supabase
      const { error } = await supabase
        .from('scans')
        .insert([
          { 
            username: formData.username, 
            viewer_name: formData.viewerName, 
            relationship: formData.relationship, 
            time_range: formData.timeRange 
          }
        ]);
      
      if (error) {
        console.error('Error saving to Supabase:', error.message);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
    } finally {
      setIsSaving(false);
      setStep('loading');
      setLoadingProgress(0);
      setLoadingMessageIndex(0);
    }
  };

  // Loading animation logic
  useEffect(() => {
    if (step === 'loading') {
      const duration = 6000; // 6 seconds
      const interval = 50;
      const stepSize = 100 / (duration / interval);

      const timer = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            generateResults();
            setTimeout(() => setStep('result'), 500);
            return 100;
          }
          return prev + stepSize;
        });
      }, interval);

      const messageTimer = setInterval(() => {
        setLoadingMessageIndex(prev => (prev + 1) % loadingMessages.length);
      }, 1200);

      return () => {
        clearInterval(timer);
        clearInterval(messageTimer);
      };
    }
  }, [step]);

  const resetApp = () => {
    setStep('form');
    setFormData({
      username: '',
      viewerName: '',
      relationship: 'Friend',
      timeRange: 'Last 24h',
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-purple-500/30 overflow-x-hidden">
      {/* Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-md mx-auto px-6 py-12 flex flex-col min-h-screen">
        {/* Header */}
        <header className="text-center mb-10">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 mb-4 shadow-lg shadow-purple-500/20"
          >
            <Instagram size={32} className="text-white" />
          </motion.div>
          <motion.h1 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400"
          >
            Insta Profile Insights
          </motion.h1>
          <motion.p 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-500 text-sm mt-1"
          >
            Premium Analytics Dashboard
          </motion.p>
        </header>

        <main className="flex-grow flex flex-col">
          <AnimatePresence mode="wait">
            {step === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl rounded-3xl p-8 shadow-2xl"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                    <Eye size={20} />
                  </div>
                  <h2 className="text-lg font-semibold">Check Who Viewed Your Profile</h2>
                </div>

                <form onSubmit={handleStartScan} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Instagram Username</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-purple-400 transition-colors">
                        <span className="text-lg font-medium">@</span>
                      </div>
                      <input
                        required
                        type="text"
                        placeholder="username"
                        className="w-full bg-white/[0.05] border border-white/[0.1] rounded-2xl py-4 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all placeholder:text-gray-600"
                        value={formData.username}
                        onChange={e => setFormData({...formData, username: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Suspected Viewer</label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-purple-400 transition-colors">
                        <Search size={18} />
                      </div>
                      <input
                        required
                        type="text"
                        placeholder="Their name or username"
                        className="w-full bg-white/[0.05] border border-white/[0.1] rounded-2xl py-4 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all placeholder:text-gray-600"
                        value={formData.viewerName}
                        onChange={e => setFormData({...formData, viewerName: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Relationship</label>
                      <div className="relative">
                        <select
                          className="w-full bg-white/[0.05] border border-white/[0.1] rounded-2xl py-4 px-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 appearance-none text-sm"
                          value={formData.relationship}
                          onChange={e => setFormData({...formData, relationship: e.target.value})}
                        >
                          {relationships.map(r => <option key={r} value={r} className="bg-[#1a1a1a]">{r}</option>)}
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-500">
                          <Users size={16} />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1">Time Range</label>
                      <div className="relative">
                        <select
                          className="w-full bg-white/[0.05] border border-white/[0.1] rounded-2xl py-4 px-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 appearance-none text-sm"
                          value={formData.timeRange}
                          onChange={e => setFormData({...formData, timeRange: e.target.value})}
                        >
                          {timeRanges.map(t => <option key={t} value={t} className="bg-[#1a1a1a]">{t}</option>)}
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-500">
                          <Clock size={16} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSaving}
                    className={`w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-purple-600/20 flex items-center justify-center gap-2 mt-4 transition-all ${isSaving ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    {isSaving ? (
                      <RefreshCcw size={20} className="animate-spin" />
                    ) : (
                      <>
                        Scan Profile
                        <ChevronRight size={20} />
                      </>
                    )}
                  </motion.button>
                </form>
              </motion.div>
            )}

            {step === 'loading' && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-12"
              >
                <div className="relative w-48 h-48 mb-12">
                  {/* Outer Ring */}
                  <svg className="w-full h-full rotate-[-90deg]">
                    <circle
                      cx="96"
                      cy="96"
                      r="88"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="transparent"
                      className="text-white/[0.05]"
                    />
                    <motion.circle
                      cx="96"
                      cy="96"
                      r="88"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="transparent"
                      strokeDasharray="552.92"
                      strokeDashoffset={552.92 - (552.92 * loadingProgress) / 100}
                      className="text-purple-500"
                      strokeLinecap="round"
                    />
                  </svg>
                  
                  {/* Inner Content */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                      animate={{ 
                        scale: [1, 1.1, 1],
                        opacity: [0.5, 1, 0.5]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-purple-400 mb-2"
                    >
                      <Activity size={40} />
                    </motion.div>
                    <span className="text-3xl font-bold tabular-nums">{Math.round(loadingProgress)}%</span>
                  </div>
                </div>

                <div className="text-center space-y-4 w-full max-w-xs">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={loadingMessageIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-purple-300 font-medium h-6"
                    >
                      {loadingMessages[loadingMessageIndex]}
                    </motion.p>
                  </AnimatePresence>
                  
                  <div className="w-full bg-white/[0.05] h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-purple-600 to-indigo-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${loadingProgress}%` }}
                    />
                  </div>
                  <p className="text-gray-500 text-xs uppercase tracking-widest">Processing Data</p>
                </div>
              </motion.div>
            )}

            {step === 'result' && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Summary Card */}
                <div className="bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-white/[0.1] backdrop-blur-xl rounded-3xl p-8 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-20">
                    <ShieldCheck size={60} className="text-purple-400" />
                  </div>
                  
                  <h2 className="text-gray-400 text-sm font-medium uppercase tracking-widest mb-2">Total Profile Views</h2>
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-6xl font-black text-white">{totalViews}</span>
                    <div className="flex flex-col items-start">
                      <span className="text-green-400 text-sm font-bold flex items-center gap-1">
                        +12% <Activity size={12} />
                      </span>
                      <span className="text-gray-500 text-xs">vs last period</span>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm mt-4">
                    Insights for <span className="text-white font-semibold">@{formData.username}</span> over the {formData.timeRange.toLowerCase()}
                  </p>
                </div>

                {/* Detailed List */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2">Top Profile Visitors</h3>
                  {fakeViewers.map((viewer, idx) => (
                    <motion.div
                      key={viewer.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 flex items-center gap-4 hover:bg-white/[0.06] transition-colors group"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-gray-400 group-hover:from-purple-600 group-hover:to-indigo-600 group-hover:text-white transition-all">
                        {idx === 0 ? <UserCheck size={24} /> : <Users size={20} />}
                      </div>
                      <div className="flex-grow">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-gray-200">@{viewer.name}</h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                            {viewer.relationship}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock size={10} /> {viewer.timestamp}
                          </span>
                          <span className="text-xs font-medium text-gray-400">
                            {viewer.views} views
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={resetApp}
                  className="w-full bg-white/[0.05] border border-white/[0.1] hover:bg-white/[0.1] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all"
                >
                  <RefreshCcw size={18} />
                  Scan Again
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer / Disclaimer */}
        <footer className="mt-auto pt-10 text-center">
          <p className="text-[10px] text-gray-600 uppercase tracking-[0.2em] leading-relaxed max-w-[250px] mx-auto">
            This is a simulated tool for entertainment purposes only. No real data is accessed.
          </p>
        </footer>
      </div>

      {/* Custom Styles for Select and Scrollbar */}
      <style>{`
        select option {
          background-color: #1a1a1a;
          color: white;
        }
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}
