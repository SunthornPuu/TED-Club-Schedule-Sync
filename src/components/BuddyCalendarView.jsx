import { useState, useEffect } from 'react';
import { mockSupabaseApi } from '../lib/supabase';
import { COLOR_MAP } from '../data/roster';

const DAYS_IN_JUNE_2026 = 30;
const START_DAY_OFFSET = 1; // June 1, 2026 is Monday
const WEEKS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function BuddyCalendarView({ user }) {
  const [availabilities, setAvailabilities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Map assigned leaders to color index 2-6
  const leaderColors = {};
  user.assignedLeaders?.forEach((name, index) => {
    leaderColors[name] = Math.min(index + 2, 6); // Max out at color index 6
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        if (user.assignedLeaders?.length > 0) {
          const data = await mockSupabaseApi.fetchAvailabilities(user.assignedLeaders);
          setAvailabilities(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const renderLegend = () => {
    if (!user.assignedLeaders) return null;
    return (
      <div className="p-4 border-b border-[#e2e1dc] bg-stone-50 flex flex-wrap gap-4 items-center justify-center">
        <span className="text-xs font-bold uppercase tracking-widest text-black mr-2">Legend:</span>
        {user.assignedLeaders.map((name) => {
          const colorIdx = leaderColors[name];
          const colorClasses = COLOR_MAP[colorIdx];
          return (
            <div key={name} className={`px-3 py-1 text-xs font-medium rounded-full ${colorClasses}`}>
              {name}
            </div>
          );
        })}
      </div>
    );
  };

  const renderCells = () => {
    const cells = [];
    
    // Empty cells before start of month
    for (let i = 0; i < START_DAY_OFFSET; i++) {
      cells.push(<div key={`empty-start-${i}`} className="min-h-[120px] border-b-2 border-r-2 border-gray-100 bg-gray-50"></div>);
    }

    // Process days
    for (let day = 1; day <= DAYS_IN_JUNE_2026; day++) {
      const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
      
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
          className="min-h-[140px] p-2 border-b-2 border-r-2 border-gray-100 relative flex flex-col gap-1 overflow-hidden"
        >
          <span className="text-sm font-bold text-black mb-1">{day}</span>
          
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
      cells.push(<div key={`empty-end-${i}`} className="min-h-[120px] border-b-2 border-r-2 border-gray-100 bg-gray-50"></div>);
    }

    return cells;
  };

  if (loading) {
    return <div className="p-12 text-center text-[#777]">Loading availability...</div>;
  }

  return (
    <div>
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
