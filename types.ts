// FIX: Removed self-import of 'User' which conflicted with the local declaration of the same name.
export interface User {
  id: string;
  username: string;
  password?: string;
  avatar: string;
  fullName: string;
  bio?: string;
  isVerified?: boolean;
  isBusiness?: boolean;
  isBusinessPending?: boolean;
  following?: string[];
  isAdmin?: boolean;
  subscriptionPlan?: 'monthly' | 'semi-annual' | 'annual' | 'lifetime' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  // New fields for profile redesign
  coverPhoto?: string;
  location?: string;
  website?: string;
  checkIns?: number;
}

export interface Story {
    id: string;
    user: User;
    type: 'image' | 'video';
    url: string;
    isViewed?: boolean;
    isLive?: boolean;
}

export interface Comment {
  id: string;
  user: User;
  text: string;
  timestamp: string;
}

export interface Post {
  id: string;
  user: User;
  type: 'image' | 'video' | 'text';
  contentUrl?: string;
  caption: string;
  hashtags?: string[];
  location?: string;
  locationDetails?: {
      name: string;
      address: string;
      rating: number;
  };
  coordinates?: [number, number];
  likes: number;
  isLiked?: boolean;
  isSaved?: boolean;
  comments: Comment[];
  timestamp: string;
}

export interface Message {
  id: string;
  sender: User;
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  participants: User[];
  messages: Message[];
  lastMessage: string;
  // New properties for new design
  title?: string; // For group chats, otherwise participant name
  isGroup?: boolean;
  unreadCount?: number;
  isStarred?: boolean;
  isActive?: boolean;
  avatar?: string; // For group chat custom avatar
  timestamp: string;
}

export interface Business {
  id: string;
  name: string;
  avatar: string;
  category: string;
  description: string;
  posts: Post[];
}

export interface Notification {
  id: string;
  user: User;
  type: 'like' | 'comment' | 'follow';
  post?: Post;
  timestamp: string;
  isRead?: boolean;
}

export interface PendingSubscription {
  id: string;
  userId: string;
  user: User;
  planKey: 'monthly' | 'semi-annual' | 'annual' | 'lifetime' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  planName: string;
  price: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface SubscriptionPlan {
  key: string;
  name: string;
  duration: string;
  price: string; // Stored as a string of numbers, e.g., "100000"
}

export interface PaymentConfig {
  accountName: string;
  accountNumber: string;
  bankId: string; // e.g., 970422 for MB Bank
}