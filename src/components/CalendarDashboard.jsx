import LeaderCalendarView from './LeaderCalendarView';
import BuddyCalendarView from './BuddyCalendarView';

export default function CalendarDashboard({ user }) {
  return (
    <div className="animate-in fade-in zoom-in-95 duration-500">
      <div className="mb-8 border-l-4 border-[#e62b1e] pl-4">
        <h2 className="text-3xl font-bold uppercase tracking-tighter text-black">June 2026</h2>
        <p className="text-gray-500 font-medium mt-1 uppercase tracking-wider text-xs">
          {user.role === 'Leader' 
            ? "Tap the days you are available to meet" 
            : "Availability of your assigned leaders"}
        </p>
      </div>

      <div className="bg-white border-2 border-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        {user.role === 'Leader' ? (
          <LeaderCalendarView user={user} />
        ) : (
          <BuddyCalendarView user={user} />
        )}
      </div>
    </div>
  );
}
