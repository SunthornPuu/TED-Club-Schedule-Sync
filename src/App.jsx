import { useState } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import CalendarDashboard from './components/CalendarDashboard';
import { isMockSupabase } from './lib/supabase';

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-[#e62b1e] selection:text-white">
      {/* Header bar */}
      {currentUser && (
        <header className="px-6 py-4 border-b-2 border-black bg-white flex justify-between items-center">
          <div className="font-bold text-2xl tracking-tighter uppercase text-black flex items-center gap-3">
            <span>TED <span className="text-[#e62b1e]">Club</span> <span className="font-light text-xl">Schedule Sync</span></span>
            {isMockSupabase && (
              <span className="bg-orange-100 text-orange-800 text-[10px] px-2 py-1 uppercase tracking-widest border border-orange-300 font-bold">Mock DB</span>
            )}
            {!isMockSupabase && (
              <span className="bg-green-100 text-green-800 text-[10px] px-2 py-1 uppercase tracking-widest border border-green-300 font-bold">Live DB</span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 font-medium">
              Logged in as <span className="font-bold text-black">{currentUser.name}</span> ({currentUser.role})
            </span>
            <button 
              onClick={() => setCurrentUser(null)}
              className="text-sm px-4 py-1.5 font-bold uppercase tracking-wide border-2 border-black text-black hover:bg-black hover:text-white transition-colors"
            >
              Log out
            </button>
          </div>
        </header>
      )}

      <main className="max-w-5xl mx-auto p-6">
        {!currentUser ? (
          <WelcomeScreen onLogin={setCurrentUser} />
        ) : (
          <CalendarDashboard user={currentUser} />
        )}
      </main>
    </div>
  );
}

export default App;
