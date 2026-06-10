import { useState, useEffect } from 'react';
import { mockSupabaseApi } from '../lib/supabase';
import { COLOR_MAP } from '../data/roster';

const DAYS_IN_JUNE_2026 = 30;
const START_DAY_OFFSET = 1; // June 1, 2026 is Monday
const WEEKS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function BuddyCalendarView({ user }) {
  const [availabilities, setAvailabilities] = useState([]);
  const [buddyDates, setBuddyDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Map assigned leaders to color index 2-6
  const leaderColors = {};
  user.assignedLeaders?.forEach((name, index) => {
    leaderColors[name] = Math.min(index + 2, 6); // Max out at color index 6
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setErrorMsg('');
      try {
        // Load leader availabilities
        if (user.assignedLeaders?.length > 0) {
          const data = await mockSupabaseApi.fetchAvailabilities(user.assignedLeaders);
          setAvailabilities(data);
        }
        // Load buddy's own selected dates
        const buddyData = await mockSupabaseApi.fetchBuddyAvailabilities([user.name]);
        setBuddyDates(buddyData.map(d => d.date));
      } catch (e) {
        console.error("Load Data Error:", e);
        setErrorMsg("Failed to load: " + (e.message || JSON.stringify(e)));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const isDateAvailable = (day) => day >= 12 && day <= 17;

  const toggleDay = async (day) => {
    if (!isDateAvailable(day)) return;
    const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
    const isSelected = buddyDates.includes(dateStr);

    // Optimistic UI update
    const newDates = isSelected
      ? buddyDates.filter(d => d !== dateStr)
      : [...buddyDates, dateStr];

    setBuddyDates(newDates);
    setErrorMsg('');

    try {
      if (isSelected) {
        await mockSupabaseApi.removeBuddyAvailability(user.name, dateStr);
      } else {
        await mockSupabaseApi.addBuddyAvailability(user.name, dateStr);
      }
    } catch (e) {
      console.error("Toggle Day Error:", e);
      let details = e.message || JSON.stringify(e);
      if (e.code === '42P01') details = "Table 'buddy_availabilities' does not exist.";
      if (e.code === '42501') details = "Row Level Security (RLS) is blocking the request. Please disable RLS or add a policy.";
      setErrorMsg("Failed to save: " + details);
      // Revert on error
      setBuddyDates(buddyDates);
    }
  };

  const renderLegend = () => {
    if (!user.assignedLeaders) return null;
    return (
      <div className="p-4 border-b-2 border-gray-200 bg-gray-50 flex flex-wrap gap-4 items-center justify-center">
        <span className="text-xs font-bold uppercase tracking-widest text-black mr-2">Leaders:</span>
        {user.assignedLeaders.map((name) => {
          const colorIdx = leaderColors[name];
          const colorClasses = COLOR_MAP[colorIdx];
          return (
            <div key={name} className={`px-3 py-1 text-xs font-medium rounded-full ${colorClasses}`}>
              {name}
            </div>
          );
        })}
        <span className="mx-2 text-gray-300">|</span>
        <span className="text-xs font-bold uppercase tracking-widest text-black mr-2">You:</span>
        <div className={`px-3 py-1 text-xs font-medium rounded-full ${COLOR_MAP[1]}`}>
          {user.name}
        </div>
      </div>
    );
  };

  const renderCells = () => {
    const cells = [];
    
    // Empty cells before start of month
    for (let i = 0; i < START_DAY_OFFSET; i++) {
      cells.push(<div key={`empty-start-${i}`} className="min-h-[140px] border-b-2 border-r-2 border-gray-100 bg-gray-50"></div>);
    }

    // Process days
    for (let day = 1; day <= DAYS_IN_JUNE_2026; day++) {
      const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
      const available = isDateAvailable(day);
      const isBuddySelected = buddyDates.includes(dateStr);
      
      const dayOfWeek = (day + START_DAY_OFFSET - 1) % 7;
      const isSaturday = dayOfWeek === 6;
      const isSunday = dayOfWeek === 0;

      // Find all leaders free on this day
      const freeLeaders = user.assignedLeaders?.filter(name => 
        availabilities.some(a => a.leader_name === name && a.date === dateStr)
      ) || [];

      cells.push(
        <div 
          key={day} 
          onClick={() => toggleDay(day)}
          className={`min-h-[140px] p-2 border-b-2 border-r-2 border-gray-100 relative flex flex-col gap-1 overflow-hidden transition-colors ${
            available
              ? 'cursor-pointer hover:bg-gray-100'
              : 'cursor-not-allowed bg-gray-50'
          }`}
        >
          <span className={`text-sm font-bold mb-1 ${
            available ? 'text-black' : 'text-gray-300'
          }`}>{day}</span>

          {!available && (
            <div className="mt-1 py-2 px-2 text-xs font-medium text-gray-300 select-none">
              Unavailable
            </div>
          )}

          {/* Buddy's own selection */}
          {isBuddySelected && available && (
            <div className={`py-1 px-2 text-[10px] leading-tight font-bold truncate rounded-sm mx-1 ${COLOR_MAP[1]}`}>
              ✓ {user.name}
            </div>
          )}
          
          {/* Leader availability pills */}
          <div className="flex flex-col gap-[2px]">
            {freeLeaders.map(name => {
              const prevStr = `2026-06-${String(day - 1).padStart(2, '0')}`;
              const nextStr = `2026-06-${String(day + 1).padStart(2, '0')}`;
              
              const isPrevSelected = availabilities.some(a => a.leader_name === name && a.date === prevStr);
              const isNextSelected = availabilities.some(a => a.leader_name === name && a.date === nextStr);
              
              const colorIdx = leaderColors[name];
              let pillClasses = COLOR_MAP[colorIdx];

              if (isPrevSelected && !isSunday) {
                pillClasses += " rounded-l-none -ml-2 pl-4";
              } else {
                pillClasses += " rounded-l-sm ml-1";
              }
              
              if (isNextSelected && !isSaturday) {
                pillClasses += " rounded-r-none -mr-2 pr-4 z-10 relative";
              } else {
                pillClasses += " rounded-r-sm mr-1";
              }

              return (
                <div 
                  key={name}
                  className={`py-1 px-1 text-[10px] leading-tight font-medium truncate ${pillClasses}`}
                  title={name}
                >
                  {name}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Empty cells at end
    const totalCells = START_DAY_OFFSET + DAYS_IN_JUNE_2026;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 0; i < remaining; i++) {
      cells.push(<div key={`empty-end-${i}`} className="min-h-[140px] border-b-2 border-r-2 border-gray-100 bg-gray-50"></div>);
    }

    return cells;
  };

  if (loading) {
    return <div className="p-12 text-center text-[#777]">Loading availability...</div>;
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
