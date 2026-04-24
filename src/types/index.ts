export interface User {
  id: string;
  email: string;
  phone?: string;
  nickname: string;
  avatar_url?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  bio?: string;
  school?: string;
  major?: string;
  grade?: string;
  enrollment_year?: number;
  interests?: string[];
  location?: string;
  coordinates?: { lat: number; lng: number };
  is_verified: boolean;
  verification_status: 'pending' | 'approved' | 'rejected' | null;
  created_at: string;
}

export interface Verification {
  id: string;
  user_id: string;
  doc_type: 'student_card' | 'chsi_screenshot';
  doc_url: string;
  status: 'pending' | 'approved' | 'rejected';
  submitted_at: string;
  reviewed_at?: string;
  reviewer_note?: string;
}

export interface Friendship {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
  requester?: User;
  addressee?: User;
}

export interface Circle {
  id: string;
  name: string;
  description: string;
  category: string;
  cover_image?: string;
  creator_id: string;
  member_count: number;
  is_active: boolean;
  created_at: string;
  creator?: User;
  is_member?: boolean;
  member_status?: 'pending' | 'approved' | 'rejected' | null;
}

export interface CircleMember {
  id: string;
  circle_id: string;
  user_id: string;
  role: 'member' | 'admin' | 'owner';
  status: 'pending' | 'approved' | 'rejected';
  joined_at?: string;
  user?: User;
}

export interface Post {
  id: string;
  circle_id?: string;
  author_id: string;
  content: string;
  images?: string[];
  likes_count: number;
  comments_count: number;
  created_at: string;
  author?: User;
  circle?: Circle;
}

export interface LoginCredentials {
  email?: string;
  phone?: string;
  password: string;
}

export interface RegisterData {
  email?: string;
  phone?: string;
  password: string;
  nickname: string;
}

export interface ProfileUpdateData {
  nickname?: string;
  avatar_url?: string;
  gender?: 'male' | 'female' | 'other';
  birthday?: string;
  bio?: string;
  school?: string;
  major?: string;
  grade?: string;
  enrollment_year?: number;
  interests?: string[];
  location?: string;
}
