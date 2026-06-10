import { useState, useEffect } from 'react';
import { mockSupabaseApi } from '../lib/supabase';
import { ROSTER } from '../data/roster';

const DAYS_IN_JUNE_2026 = 30;
const START_DAY_OFFSET = 1; // June 1, 2026 is Monday
const WEEKS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Curated color palette for buddy pills
const BUDDY_COLORS = [
  'bg-[#e62b1e] text-white',       // TED Red
  'bg-black text-white',
  'bg-stone-800 text-white',
  'bg-amber-500 text-white',
  'bg-emerald-600 text-white',
  'bg-sky-600 text-white',
  'bg-purple-600 text-white',
  'bg-pink-600 text-white',
  'bg-indigo-600 text-white',
  'bg-teal-600 text-white',
  'bg-orange-600 text-white',
  'bg-rose-700 text-white',
  'bg-cyan-700 text-white',
  'bg-violet-700 text-white',
  'bg-lime-700 text-white',
  'bg-fuchsia-700 text-white',
  'bg-stone-600 text-white',
  'bg-amber-700 text-white',
  'bg-emerald-800 text-white',
  'bg-sky-800 text-white',
  'bg-red-800 text-white',
  'bg-blue-800 text-white',
];

export default function SupremeBuddyView() {
  const [buddyAvailabilities, setBuddyAvailabilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Get all buddies from roster
  const allBuddies = ROSTER.users.filter(u => u.role === 'Buddy');

  // Assign a color to each buddy
  const buddyColorMap = {};
  allBuddies.forEach((buddy, idx) => {
    buddyColorMap[buddy.name] = BUDDY_COLORS[idx % BUDDY_COLORS.length];
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setErrorMsg('');
      try {
        const buddyNames = allBuddies.map(b => b.name);
        const data = await mockSupabaseApi.fetchBuddyAvailabilities(buddyNames);
        setBuddyAvailabilities(data);
      } catch (e) {
        console.error("Load Data Error:", e);
        setErrorMsg("Failed to load: " + (e.message || JSON.stringify(e)));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const renderLegend = () => (
    <div className="p-4 border-b-2 border-gray-200 bg-gray-50">
      <div className="text-xs font-bold uppercase tracking-widest text-black mb-3 text-center">All Buddies</div>
      <div className="flex flex-wrap gap-2 items-center justify-center">
        {allBuddies.map((buddy) => (
          <div key={buddy.id} className={`px-3 py-1 text-xs font-medium rounded-full ${buddyColorMap[buddy.name]}`}>
            {buddy.name}
          </div>
        ))}
      </div>
    </div>
  );

  const renderCells = () => {
    const cells = [];

    // Empty cells before start of month
    for (let i = 0; i < START_DAY_OFFSET; i++) {
      cells.push(<div key={`empty-start-${i}`} className="min-h-[160px] border-b-2 border-r-2 border-gray-100 bg-gray-50"></div>);
    }

    for (let day = 1; day <= DAYS_IN_JUNE_2026; day++) {
      const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
      const isInRange = day >= 12 && day <= 17;

      // Find all buddies available on this day
      const freeBuddies = allBuddies.filter(buddy =>
        buddyAvailabilities.some(a => a.buddy_name === buddy.name && a.date === dateStr)
      );

      cells.push(
        <div
          key={day}
          className={`min-h-[160px] p-2 border-b-2 border-r-2 border-gray-100 relative flex flex-col overflow-hidden ${
            isInRange ? 'bg-white' : 'bg-gray-50'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className={`text-sm font-bold ${isInRange ? 'text-black' : 'text-gray-300'}`}>{day}</span>
            {freeBuddies.length > 0 && (
              <span className="text-[9px] font-bold bg-black text-white rounded-full w-5 h-5 flex items-center justify-center">
                {freeBuddies.length}
              </span>
            )}
          </div>

          {!isInRange && (
            <div className="text-xs font-medium text-gray-300 select-none mt-1">
              Unavailable
            </div>
          )}

          <div className="flex flex-col gap-[2px] mt-1 overflow-y-auto max-h-[120px]">
            {freeBuddies.map(buddy => (
              <div
                key={buddy.id}
                className={`py-0.5 px-1.5 text-[9px] leading-tight font-medium truncate rounded-sm mx-0.5 ${buddyColorMap[buddy.name]}`}
                title={buddy.name}
              >
                {buddy.name}
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Empty cells at end
    const totalCells = START_DAY_OFFSET + DAYS_IN_JUNE_2026;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 0; i < remaining; i++) {
      cells.push(<div key={`empty-end-${i}`} className="min-h-[160px] border-b-2 border-r-2 border-gray-100 bg-gray-50"></div>);
    }

    return cells;
  };

  if (loading) {
    return <div className="p-12 text-center text-[#777]">Loading all buddy data...</div>;
  }

  return (
    <div>
      {errorMsg && (
        <div className="p-4 bg-red-50 text-[#d84b4b] text-sm border-b border-red-100 flex justify-between items-center">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="text-[#d84b4b] hover:text-red-700 font-bold ml-4">&times;</button>
        </div>
      )}
      {renderLegend()}
      <div className="grid grid-cols-7 border-b-2 border-black bg-black">
        {WEEKS.map(w => (
          <div key={w} className="py-3 text-center text-xs font-bold uppercase tracking-widest text-white border-r border-gray-800 last:border-r-0">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {renderCells()}
      </div>
    </div>
  );
}
