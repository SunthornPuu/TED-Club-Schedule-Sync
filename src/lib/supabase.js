import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mock.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-key';

// Check if we are using a mock (no real env vars provided)
export const isMockSupabase = supabaseUrl === 'https://mock.supabase.co';

if (isMockSupabase) {
  console.warn('Supabase credentials missing. Running with mock in-memory store for availabilities.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// --- MOCK IMPLEMENTATION ---
// We keep an in-memory array of availabilities so the app still functions without a backend.
let mockAvailabilities = [];
let mockIdCounter = 1;
let mockBuddyAvailabilities = [];
let mockBuddyIdCounter = 1;

export const mockSupabaseApi = {
  // ── Leader Availabilities ──
  async fetchAvailabilities(leaderNames) {
    if (!isMockSupabase) {
      const { data, error } = await supabase
        .from('availabilities')
        .select('*')
        .in('leader_name', leaderNames);
      if (error) throw error;
      return data;
    }
    // Mock return
    return mockAvailabilities.filter(a => leaderNames.includes(a.leader_name));
  },

  async addAvailability(leaderName, dateStr) {
    if (!isMockSupabase) {
      const { data, error } = await supabase
        .from('availabilities')
        .insert([{ leader_name: leaderName, date: dateStr }])
        .select();
      if (error) throw error;
      return data;
    }
    // Mock insert
    const newEntry = { id: mockIdCounter++, leader_name: leaderName, date: dateStr };
    mockAvailabilities.push(newEntry);
    return [newEntry];
  },

  async removeAvailability(leaderName, dateStr) {
    if (!isMockSupabase) {
      const { error } = await supabase
        .from('availabilities')
        .delete()
        .match({ leader_name: leaderName, date: dateStr });
      if (error) throw error;
      return true;
    }
    // Mock delete
    mockAvailabilities = mockAvailabilities.filter(
      a => !(a.leader_name === leaderName && a.date === dateStr)
    );
    return true;
  },

  // ── Buddy Availabilities ──
  async fetchBuddyAvailabilities(buddyNames) {
    if (!isMockSupabase) {
      const { data, error } = await supabase
        .from('buddy_availabilities')
        .select('*')
        .in('buddy_name', buddyNames);
      if (error) throw error;
      return data;
    }
    return mockBuddyAvailabilities.filter(a => buddyNames.includes(a.buddy_name));
  },

  async addBuddyAvailability(buddyName, dateStr) {
    if (!isMockSupabase) {
      const { data, error } = await supabase
        .from('buddy_availabilities')
        .insert([{ buddy_name: buddyName, date: dateStr }])
        .select();
      if (error) throw error;
      return data;
    }
    const newEntry = { id: mockBuddyIdCounter++, buddy_name: buddyName, date: dateStr };
    mockBuddyAvailabilities.push(newEntry);
    return [newEntry];
  },

  async removeBuddyAvailability(buddyName, dateStr) {
    if (!isMockSupabase) {
      const { error } = await supabase
        .from('buddy_availabilities')
        .delete()
        .match({ buddy_name: buddyName, date: dateStr });
      if (error) throw error;
      return true;
    }
    mockBuddyAvailabilities = mockBuddyAvailabilities.filter(
      a => !(a.buddy_name === buddyName && a.date === dateStr)
    );
    return true;
  }
};
