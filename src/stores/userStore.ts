import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { User, Friendship } from '@/types';

interface UserState {
  recommendations: User[];
  nearbyUsers: User[];
  friends: User[];
  pendingRequests: Friendship[];
  isLoading: boolean;
  error: string | null;

  fetchRecommendations: (userId: string) => Promise<void>;
  fetchNearbyUsers: (location: string) => Promise<void>;
  sendFriendRequest: (requesterId: string, addresseeId: string) => Promise<void>;
  respondToRequest: (requestId: string, status: 'accepted' | 'rejected') => Promise<void>;
  fetchFriends: (userId: string) => Promise<void>;
  fetchPendingRequests: (userId: string) => Promise<void>;
  clearError: () => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  recommendations: [],
  nearbyUsers: [],
  friends: [],
  pendingRequests: [],
  isLoading: false,
  error: null,

  fetchRecommendations: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const { data: currentUser } = await supabase
        .from('users')
        .select('school, major, interests')
        .eq('id', userId)
        .single();

      if (!currentUser) throw new Error('用户不存在');

      let query = supabase
        .from('users')
        .select('*')
        .neq('id', userId)
        .eq('is_verified', true);

      if (currentUser.school) {
        query = query.eq('school', currentUser.school);
      }

      const { data, error } = await query.limit(20);

      if (error) throw error;

      const existingFriendships = await supabase
        .from('friendships')
        .select('requester_id, addressee_id, status')
        .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`);

      const friendIds = new Set(
        (existingFriendships.data || []).map((f) =>
          f.requester_id === userId ? f.addressee_id : f.requester_id
        )
      );

      const filteredUsers = (data || []).filter((user) => !friendIds.has(user.id));

      set({ recommendations: filteredUsers as User[] });
    } catch (err: any) {
      set({ error: err.message || '获取推荐失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchNearbyUsers: async (location) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('location', location)
        .eq('is_verified', true)
        .limit(10);

      if (error) throw error;

      set({ nearbyUsers: data as User[] });
    } catch (err: any) {
      set({ error: err.message || '获取同城用户失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  sendFriendRequest: async (requesterId, addresseeId) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.from('friendships').insert({
        requester_id: requesterId,
        addressee_id: addresseeId,
        status: 'pending',
      });

      if (error) throw error;
    } catch (err: any) {
      set({ error: err.message || '发送申请失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  respondToRequest: async (requestId, status) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase
        .from('friendships')
        .update({ status })
        .eq('id', requestId);

      if (error) throw error;

      await get().fetchPendingRequests(get().pendingRequests[0]?.addressee_id || '');
    } catch (err: any) {
      set({ error: err.message || '处理申请失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchFriends: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('friendships')
        .select(`
          requester_id,
          addressee_id,
          requester:users!friendships_requester_id_fkey(*),
          addressee:users!friendships_addressee_id_fkey(*)
        `)
        .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
        .eq('status', 'accepted');

      if (error) throw error;

      const friends = (data || []).map((f: any) =>
        f.requester_id === userId ? f.addressee : f.requester
      );

      set({ friends: friends as User[] });
    } catch (err: any) {
      set({ error: err.message || '获取好友列表失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchPendingRequests: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('friendships')
        .select(`
          *,
          requester:users!friendships_requester_id_fkey(*)
        `)
        .eq('addressee_id', userId)
        .eq('status', 'pending');

      if (error) throw error;

      set({ pendingRequests: data as Friendship[] });
    } catch (err: any) {
      set({ error: err.message || '获取申请列表失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
