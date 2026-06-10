import { useState } from 'react';
import { findUser } from '../data/roster';
import { User, Users, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function WelcomeScreen({ onLogin }) {
  const [role, setRole] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const trimmed = name.trim();

    // Special supreme buddy login — no role selection needed
    if (trimmed === 'บัดดี้หลีด') {
      setError('');
      onLogin({ id: 'supreme', name: 'บัดดี้หลีด', role: 'SupremeBuddy' });
      return;
    }

    if (!role) {
      setError('กรุณาเลือกตำแหน่งของคุณ');
      return;
    }
    if (!trimmed) {
      setError('กรุณากรอกชื่อของคุณ');
      return;
    }

    const user = findUser(trimmed, role);
    if (!user) {
      setError('กรุณากรอกชื่อให้ถูกต้อง');
    } else {
      setError('');
      onLogin(user);
    }
  };

  return (
    <div className="flex-center min-h-[70vh]">
      <div className="bg-white p-12 border-4 border-black w-full max-w-md animate-in fade-in zoom-in-95 duration-500 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <div className="text-center mb-10">
          <h1 className="font-bold text-4xl tracking-tighter uppercase text-black mb-1">
            TED <span className="text-[#e62b1e]">Club</span>
          </h1>
          <p className="text-black font-medium tracking-wide uppercase text-sm">Schedule Sync</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-8">
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500">I am a...</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => { setRole('Leader'); setError(''); }}
                className={cn(
                  "py-4 px-4 border-2 flex flex-col items-center gap-3 transition-all duration-200 uppercase tracking-wider text-sm font-bold",
                  role === 'Leader'
                    ? "border-black bg-black text-white"
                    : "border-gray-300 text-gray-500 hover:border-black hover:text-black"
                )}
              >
                <User size={24} className={role === 'Leader' ? "text-[#e62b1e]" : "text-gray-400"} />
                <span>Leader</span>
              </button>

              <button
                type="button"
                onClick={() => { setRole('Buddy'); setError(''); }}
                className={cn(
                  "py-4 px-4 border-2 flex flex-col items-center gap-3 transition-all duration-200 uppercase tracking-wider text-sm font-bold",
                  role === 'Buddy'
                    ? "border-black bg-black text-white"
                    : "border-gray-300 text-gray-500 hover:border-black hover:text-black"
                )}
              >
                <Users size={24} className={role === 'Buddy' ? "text-[#e62b1e]" : "text-gray-400"} />
                <span>Buddy</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-gray-500">Real Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="e.g. น้องเอ สุดหล่อ"
              className="w-full px-4 py-3 border-2 border-gray-300 bg-white focus:outline-none focus:border-black text-black font-medium transition-colors rounded-none"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-[#e62b1e] text-sm border-l-4 border-[#e62b1e] font-medium animate-in slide-in-from-top-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 px-4 bg-[#e62b1e] hover:bg-black text-white font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
          >
            Continue <ArrowRight size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
