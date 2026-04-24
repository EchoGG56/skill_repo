import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { User, LoginCredentials, RegisterData, ProfileUpdateData } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  updateProfile: (data: ProfileUpdateData) => Promise<void>;
  uploadAvatar: (file: File) => Promise<string | null>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      let email = credentials.email;
      
      if (!email && credentials.phone) {
        const { data: userData } = await supabase
          .from('users')
          .select('email')
          .eq('phone', credentials.phone)
          .single();
        if (userData) {
          email = userData.email;
        } else {
          throw new Error('该手机号未注册');
        }
      }

      if (!email) {
        throw new Error('请输入邮箱或手机号');
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: credentials.password,
      });

      if (error) throw error;

      await get().fetchUser();
    } catch (err: any) {
      set({ error: err.message || '登录失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const email = data.email || `${Date.now()}@phone.user`;
      
      const { error: signUpError, data: authData } = await supabase.auth.signUp({
        email,
        password: data.password,
        options: {
          data: {
            nickname: data.nickname,
            phone: data.phone,
          },
        },
      });

      if (signUpError) throw signUpError;

      if (authData.user) {
        const { error: insertError } = await supabase.from('users').insert({
          id: authData.user.id,
          email: email,
          phone: data.phone,
          nickname: data.nickname,
          is_verified: false,
          verification_status: null,
        });

        if (insertError) throw insertError;
      }

      await get().fetchUser();
    } catch (err: any) {
      set({ error: err.message || '注册失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await supabase.auth.signOut();
      set({ user: null, isAuthenticated: false });
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchUser: async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (authUser) {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', authUser.id)
          .single();

        if (error) throw error;

        set({ user: data as User, isAuthenticated: true });
      } else {
        set({ user: null, isAuthenticated: false });
      }
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const { user } = get();
      if (!user) throw new Error('用户未登录');

      const { error } = await supabase
        .from('users')
        .update(data)
        .eq('id', user.id);

      if (error) throw error;

      await get().fetchUser();
    } catch (err: any) {
      set({ error: err.message || '更新失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  uploadAvatar: async (file) => {
    try {
      const { user } = get();
      if (!user) throw new Error('用户未登录');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (err: any) {
      set({ error: err.message });
      return null;
    }
  },

  clearError: () => set({ error: null }),
}));
