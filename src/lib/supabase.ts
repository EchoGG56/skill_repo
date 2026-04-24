import { createClient } from '@supabase/supabase-js';
import type { User, Verification, Friendship, Circle, CircleMember, Post } from '@/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'id' | 'created_at'>;
        Update: Partial<User>;
      };
      verifications: {
        Row: Verification;
        Insert: Omit<Verification, 'id' | 'submitted_at'>;
        Update: Partial<Verification>;
      };
      friendships: {
        Row: Friendship;
        Insert: Omit<Friendship, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Friendship>;
      };
      circles: {
        Row: Circle;
        Insert: Omit<Circle, 'id' | 'created_at' | 'member_count'>;
        Update: Partial<Circle>;
      };
      circle_members: {
        Row: CircleMember;
        Insert: Omit<CircleMember, 'id' | 'joined_at'>;
        Update: Partial<CircleMember>;
      };
      posts: {
        Row: Post;
        Insert: Omit<Post, 'id' | 'created_at' | 'likes_count' | 'comments_count'>;
        Update: Partial<Post>;
      };
    };
  };
};
