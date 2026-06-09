import { useState, useEffect } from 'react';
import { mockSupabaseApi } from '../lib/supabase';
import { COLOR_MAP } from '../data/roster';
import { format, parseISO } from 'date-fns';

const DAYS_IN_JUNE_2026 = 30;
const START_DAY_OFFSET = 1; // June 1, 2026 is Monday (Sunday = 0, Monday = 1)
const WEEKS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function LeaderCalendarView({ user }) {
  const [selectedDates, setSelectedDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setErrorMsg('');
      try {
        const data = await mockSupabaseApi.fetchAvailabilities([user.name]);
        setSelectedDates(data.map(d => d.date));
      } catch (e) {
        console.error("Load Data Error:", e);
        setErrorMsg("Failed to load: " + (e.message || JSON.stringify(e)));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const toggleDay = async (day) => {
    const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
    const isSelected = selectedDates.includes(dateStr);

    // Optimistic UI update
    const newDates = isSelected
      ? selectedDates.filter(d => d !== dateStr)
      : [...selectedDates, dateStr];

    setSelectedDates(newDates);
    setErrorMsg('');

    try {
      if (isSelected) {
        await mockSupabaseApi.removeAvailability(user.name, dateStr);
      } else {
        await mockSupabaseApi.addAvailability(user.name, dateStr);
      }
    } catch (e) {
      console.error("Toggle Day Error:", e);
      let details = e.message || JSON.stringify(e);
      if (e.code === '42P01') details = "Table 'availabilities' does not exist.";
      if (e.code === '42501') details = "Row Level Security (RLS) is blocking the request. Please disable RLS or add a policy.";
      setErrorMsg("Failed to save: " + details);
      // Revert on error
      setSelectedDates(selectedDates);
    }
  };

  const renderCells = () => {
    const cells = [];

    // Empty cells before start of month
    for (let i = 0; i < START_DAY_OFFSET; i++) {
      cells.push(<div key={`empty-start-${i}`} className="min-h-[100px] border-b-2 border-r-2 border-gray-100 bg-gray-50"></div>);
    }

    // Days
    for (let day = 1; day <= DAYS_IN_JUNE_2026; day++) {
      const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
      const isSelected = selectedDates.includes(dateStr);

      const prevStr = `2026-06-${String(day - 1).padStart(2, '0')}`;
      const nextStr = `2026-06-${String(day + 1).padStart(2, '0')}`;

      const isPrevSelected = selectedDates.includes(prevStr);
      const isNextSelected = selectedDates.includes(nextStr);

      const dayOfWeek = (day + START_DAY_OFFSET - 1) % 7;
      const isSaturday = dayOfWeek === 6;
      const isSunday = dayOfWeek === 0;

      // To render continuous pills, we remove internal borders
      let pillClasses = "";
      if (isSelected) {
        pillClasses = COLOR_MAP[1]; // Leader color
        if (isPrevSelected && !isSunday) {
          pillClasses += " rounded-l-none border-l-0 -ml-2 pl-4";
        } else {
          pillClasses += " rounded-l-md ml-1";
        }

        if (isNextSelected && !isSaturday) {
          pillClasses += " rounded-r-none border-r-0 -mr-2 pr-4 z-10 relative";
        } else {
          pillClasses += " rounded-r-md mr-1";
        }
      }

      cells.push(
        <div
          key={day}
          onClick={() => toggleDay(day)}
          className="min-h-[120px] p-2 border-b-2 border-r-2 border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors relative"
        >
          <span className="text-sm font-bold text-black mb-2 inline-block">{day}</span>

          {isSelected && (
            <div className={`mt-1 py-4 px-2 text-sm font-medium transition-all ${pillClasses}`}>
              Available
            </div>
          )}
        </div>
      );
    }

    // Empty cells at end
    const totalCells = START_DAY_OFFSET + DAYS_IN_JUNE_2026;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 0; i < remaining; i++) {
      cells.push(<div key={`empty-end-${i}`} className="min-h-[100px] border-b-2 border-r-2 border-gray-100 bg-gray-50"></div>);
    }

    return cells;
  };

  if (loading) {
    return <div className="p-12 text-center text-[#777]">Loading schedule...</div>;
  }

  return (
    <div>
      {errorMsg && (
        <div className="p-4 bg-red-50 text-[#d84b4b] text-sm border-b border-red-100 flex justify-between items-center">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="text-[#d84b4b] hover:text-red-700 font-bold ml-4">&times;</button>
        </div>
      )}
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
