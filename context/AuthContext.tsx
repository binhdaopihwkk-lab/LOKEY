import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, PendingSubscription, SubscriptionPlan, PaymentConfig } from '../types';
import { MOCK_USERS, MOCK_PENDING_SUBSCRIPTIONS, MOCK_SUBSCRIPTION_PLANS, MOCK_PAYMENT_CONFIG } from '../constants';

const USERS_STORAGE_KEY = 'registeredUsers';
const CURRENT_USER_STORAGE_KEY = 'currentUser';
const PENDING_SUBSCRIPTIONS_KEY = 'pendingSubscriptions';
const SUBSCRIPTION_HISTORY_KEY = 'subscriptionHistory';
const SUBSCRIPTION_PLANS_KEY = 'subscriptionPlans';
const PAYMENT_CONFIG_KEY = 'paymentConfig';
const QUIET_MODE_KEY = 'quietMode';


interface AuthContextType {
  user: User | null;
  users: User[];
  isLoading: boolean;
  login: (username: string, password_sha1: string) => Promise<boolean>;
  logout: () => void;
  signup: (fullName: string, username: string, password_sha1: string) => Promise<{ success: boolean; messageKey?: string }>;
  updateUser: (updatedUser: User) => void;
  toggleFollow: (userId: string) => void;
  toggleVerifyUser: (userId: string) => void;
  deleteUsers: (userIds: string[]) => void;
  verifyUsers: (userIds: string[]) => void;
  approveBusinessAccount: (userId: string) => void;
  rejectBusinessAccount: (userId: string) => void;
  requestBusinessAccount: (userId: string) => void;
  isQuietMode: boolean;
  toggleQuietMode: () => void;
  pendingSubscriptions: PendingSubscription[];
  subscriptionHistory: PendingSubscription[];
  approveSubscription: (subscriptionId: string) => void;
  rejectSubscription: (subscriptionId: string) => void;
  subscriptionPlans: SubscriptionPlan[];
  paymentConfig: PaymentConfig;
  updateSubscriptionPlans: (plans: SubscriptionPlan[]) => void;
  updatePaymentConfig: (config: PaymentConfig) => void;
  submitSubscriptionRequest: (plan: SubscriptionPlan) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(() => {
    const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    return storedUsers ? JSON.parse(storedUsers) : MOCK_USERS;
  });
  const [isLoading, setIsLoading] = useState(true);

  // Subscription state
  const [pendingSubscriptions, setPendingSubscriptions] = useState<PendingSubscription[]>(() => {
    const stored = localStorage.getItem(PENDING_SUBSCRIPTIONS_KEY);
    return stored ? JSON.parse(stored) : MOCK_PENDING_SUBSCRIPTIONS.filter(s => s.status === 'pending');
  });

  const [subscriptionHistory, setSubscriptionHistory] = useState<PendingSubscription[]>(() => {
    const stored = localStorage.getItem(SUBSCRIPTION_HISTORY_KEY);
    return stored ? JSON.parse(stored) : MOCK_PENDING_SUBSCRIPTIONS;
  });

  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>(() => {
    const stored = localStorage.getItem(SUBSCRIPTION_PLANS_KEY);
    return stored ? JSON.parse(stored) : MOCK_SUBSCRIPTION_PLANS;
  });

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(() => {
    const stored = localStorage.getItem(PAYMENT_CONFIG_KEY);
    return stored ? JSON.parse(stored) : MOCK_PAYMENT_CONFIG;
  });

  const [isQuietMode, setIsQuietMode] = useState<boolean>(() => {
    const stored = localStorage.getItem(QUIET_MODE_KEY);
    return stored ? JSON.parse(stored) : false;
  });


  useEffect(() => {
    setIsLoading(true);
    const storedUser = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (storedUser) {
      const foundUser = users.find(u => u.id === JSON.parse(storedUser).id);
      setUser(foundUser || null);
    }
    setIsLoading(false);
  }, [users]);

  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }, [users]);
  
  useEffect(() => {
    localStorage.setItem(PENDING_SUBSCRIPTIONS_KEY, JSON.stringify(pendingSubscriptions));
    const allHistory = [...pendingSubscriptions, ...subscriptionHistory.filter(h => h.status !== 'pending')];
    localStorage.setItem(SUBSCRIPTION_HISTORY_KEY, JSON.stringify(allHistory));
  }, [pendingSubscriptions, subscriptionHistory]);

  useEffect(() => {
    localStorage.setItem(SUBSCRIPTION_PLANS_KEY, JSON.stringify(subscriptionPlans));
  }, [subscriptionPlans]);

  useEffect(() => {
    localStorage.setItem(PAYMENT_CONFIG_KEY, JSON.stringify(paymentConfig));
  }, [paymentConfig]);
  
  useEffect(() => {
    localStorage.setItem(QUIET_MODE_KEY, JSON.stringify(isQuietMode));
  }, [isQuietMode]);


  const login = async (username: string, password_sha1: string): Promise<boolean> => {
    // Simulate API delay
    await new Promise(res => setTimeout(res, 500));
    const foundUser = users.find(u => u.username === username && u.password === password_sha1);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(foundUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  };
  
  const signup = async (fullName: string, username: string, password_sha1: string): Promise<{ success: boolean; messageKey?: string }> => {
    await new Promise(res => setTimeout(res, 500));
    if (users.some(u => u.username === username)) {
      return { success: false, messageKey: 'error.usernameTaken' };
    }
    if (password_sha1.length < 6) {
        return { success: false, messageKey: 'error.passwordTooShort' };
    }
    const newUser: User = {
      id: `u${users.length + 1}`,
      username,
      password: password_sha1,
      fullName,
      avatar: `https://i.pravatar.cc/150?u=${username}`,
      bio: '',
      following: [],
    };
    setUsers(prev => [...prev, newUser]);
    setUser(newUser);
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(newUser));
    return { success: true };
  };

  const updateUser = (updatedUser: User) => {
    setUsers(users.map(u => (u.id === updatedUser.id ? updatedUser : u)));
    if (user?.id === updatedUser.id) {
        setUser(updatedUser);
        localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(updatedUser));
    }
  };

  const toggleFollow = (userId: string) => {
      if (!user) return;
      const isFollowing = user.following?.includes(userId);
      const updatedUser: User = {
          ...user,
          following: isFollowing 
              ? user.following?.filter(id => id !== userId)
              : [...(user.following || []), userId]
      };
      updateUser(updatedUser);
  };
  
  const toggleVerifyUser = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, isVerified: !u.isVerified } : u));
  };
  
  const verifyUsers = (userIds: string[]) => {
      setUsers(prevUsers => prevUsers.map(u => userIds.includes(u.id) ? { ...u, isVerified: true } : u));
  };

  const deleteUsers = (userIds: string[]) => {
    setUsers(users.filter(u => !userIds.includes(u.id)));
    if (user && userIds.includes(user.id)) {
        logout();
    }
  };

  const approveBusinessAccount = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, isBusiness: true, isBusinessPending: false } : u));
  };

  const rejectBusinessAccount = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, isBusinessPending: false } : u));
  };
  
  const requestBusinessAccount = (userId: string) => {
      setUsers(users.map(u => u.id === userId ? { ...u, isBusinessPending: true } : u));
  };

  const toggleQuietMode = () => {
      setIsQuietMode(prev => !prev);
  };
  
  const updateSubscriptionStatus = (subscriptionId: string, status: 'approved' | 'rejected') => {
      const subToUpdate = pendingSubscriptions.find(s => s.id === subscriptionId);
      if (!subToUpdate) return;
      
      const updatedSub = { ...subToUpdate, status };

      // Move from pending to history
      setPendingSubscriptions(prev => prev.filter(s => s.id !== subscriptionId));
      setSubscriptionHistory(prev => [updatedSub, ...prev.filter(s => s.id !== subscriptionId)]);

      if (status === 'approved') {
          // Update user's account
          setUsers(prevUsers => prevUsers.map(u => u.id === updatedSub.userId ? { ...u, isBusiness: true, isBusinessPending: false, subscriptionPlan: updatedSub.planKey } : u));
      } else {
           // If rejected, just remove the pending status
          setUsers(prevUsers => prevUsers.map(u => u.id === updatedSub.userId ? { ...u, isBusinessPending: false } : u));
      }
  };

  const approveSubscription = (subscriptionId: string) => {
      updateSubscriptionStatus(subscriptionId, 'approved');
  };

  const rejectSubscription = (subscriptionId: string) => {
      updateSubscriptionStatus(subscriptionId, 'rejected');
  };
  
  const submitSubscriptionRequest = (plan: SubscriptionPlan) => {
    if (!user) return;

    const newSubscription: PendingSubscription = {
      id: `sub${Date.now()}`,
      userId: user.id,
      user: user,
      planKey: plan.key as 'monthly' | 'semi-annual' | 'annual' | 'lifetime' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond',
      planName: plan.name,
      price: plan.price,
      timestamp: 'Just now',
      status: 'pending',
    };

    setPendingSubscriptions(prev => [newSubscription, ...prev]);
    setSubscriptionHistory(prev => [newSubscription, ...prev]);

    const updatedUser = { ...user, isBusinessPending: true };
    updateUser(updatedUser);
  };

  const updateSubscriptionPlans = (plans: SubscriptionPlan[]) => {
      setSubscriptionPlans(plans);
  };

  const updatePaymentConfig = (config: PaymentConfig) => {
      setPaymentConfig(config);
  };

  return (
    <AuthContext.Provider value={{ 
        user,
        users,
        isLoading,
        login,
        logout,
        signup,
        updateUser,
        toggleFollow,
        toggleVerifyUser,
        deleteUsers,
        verifyUsers,
        approveBusinessAccount,
        rejectBusinessAccount,
        requestBusinessAccount,
        isQuietMode,
        toggleQuietMode,
        pendingSubscriptions,
        subscriptionHistory,
        approveSubscription,
        rejectSubscription,
        subscriptionPlans,
        paymentConfig,
        updateSubscriptionPlans,
        updatePaymentConfig,
        submitSubscriptionRequest,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};