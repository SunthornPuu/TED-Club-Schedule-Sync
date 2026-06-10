import LeaderCalendarView from './LeaderCalendarView';
import BuddyCalendarView from './BuddyCalendarView';
import SupremeBuddyView from './SupremeBuddyView';

export default function CalendarDashboard({ user }) {
  const subtitles = {
    Leader: "Tap the days you are available to meet",
    Buddy: "Tap the days you are available — your leaders' schedules are shown below",
    SupremeBuddy: "Overview of all buddy availability"
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-500">
      <div className="mb-8 border-l-4 border-[#e62b1e] pl-4">
        <h2 className="text-3xl font-bold uppercase tracking-tighter text-black">June 2026</h2>
        <p className="text-gray-500 font-medium mt-1 uppercase tracking-wider text-xs">
          {subtitles[user.role]}
        </p>
      </div>

      <div className="bg-white border-2 border-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        {user.role === 'Leader' && <LeaderCalendarView user={user} />}
        {user.role === 'Buddy' && <BuddyCalendarView user={user} />}
        {user.role === 'SupremeBuddy' && <SupremeBuddyView />}
      </div>
    </div>
  );
}
