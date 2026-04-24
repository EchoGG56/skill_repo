import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Circle, CircleMember, Post } from '@/types';

interface CircleState {
  circles: Circle[];
  myCircles: Circle[];
  currentCircle: Circle | null;
  posts: Post[];
  pendingMembers: CircleMember[];
  isLoading: boolean;
  error: string | null;

  fetchCircles: () => Promise<void>;
  fetchMyCircles: (userId: string) => Promise<void>;
  fetchCircleDetail: (circleId: string) => Promise<void>;
  joinCircle: (circleId: string, userId: string) => Promise<void>;
  approveMember: (memberId: string, status: 'approved' | 'rejected') => Promise<void>;
  fetchPendingMembers: (circleId: string) => Promise<void>;
  createPost: (circleId: string, userId: string, content: string, images?: string[]) => Promise<void>;
  fetchPosts: (circleId: string) => Promise<void>;
  clearError: () => void;
}

export const useCircleStore = create<CircleState>((set, get) => ({
  circles: [],
  myCircles: [],
  currentCircle: null,
  posts: [],
  pendingMembers: [],
  isLoading: false,
  error: null,

  fetchCircles: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('circles')
        .select(`
          *,
          creator:users(*)
        `)
        .eq('is_active', true)
        .order('member_count', { ascending: false });

      if (error) throw error;

      set({ circles: data as Circle[] });
    } catch (err: any) {
      set({ error: err.message || '获取圈子列表失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchMyCircles: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('circle_members')
        .select(`
          circle:circles(*)
        `)
        .eq('user_id', userId)
        .eq('status', 'approved');

      if (error) throw error;

      const circles = (data || []).map((item: any) => item.circle);
      set({ myCircles: circles as Circle[] });
    } catch (err: any) {
      set({ error: err.message || '获取我的圈子失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchCircleDetail: async (circleId) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('circles')
        .select(`
          *,
          creator:users(*)
        `)
        .eq('id', circleId)
        .single();

      if (error) throw error;

      set({ currentCircle: data as Circle });
    } catch (err: any) {
      set({ error: err.message || '获取圈子详情失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  joinCircle: async (circleId, userId) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.from('circle_members').insert({
        circle_id: circleId,
        user_id: userId,
        role: 'member',
        status: 'pending',
      });

      if (error) throw error;
    } catch (err: any) {
      set({ error: err.message || '申请加入失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  approveMember: async (memberId, status) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase
        .from('circle_members')
        .update({ status })
        .eq('id', memberId);

      if (error) throw error;

      if (status === 'approved') {
        const member = get().pendingMembers.find((m) => m.id === memberId);
        if (member) {
          await supabase.rpc('increment_circle_member_count', {
            circle_id: member.circle_id,
          });
        }
      }

      await get().fetchPendingMembers(get().currentCircle?.id || '');
    } catch (err: any) {
      set({ error: err.message || '审批失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchPendingMembers: async (circleId) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('circle_members')
        .select(`
          *,
          user:users(*)
        `)
        .eq('circle_id', circleId)
        .eq('status', 'pending');

      if (error) throw error;

      set({ pendingMembers: data as CircleMember[] });
    } catch (err: any) {
      set({ error: err.message || '获取待审批成员失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  createPost: async (circleId, userId, content, images = []) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.from('posts').insert({
        circle_id: circleId,
        author_id: userId,
        content,
        images,
        likes_count: 0,
        comments_count: 0,
      });

      if (error) throw error;

      await get().fetchPosts(circleId);
    } catch (err: any) {
      set({ error: err.message || '发布失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchPosts: async (circleId) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          author:users(*)
        `)
        .eq('circle_id', circleId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      set({ posts: data as Post[] });
    } catch (err: any) {
      set({ error: err.message || '获取帖子失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
