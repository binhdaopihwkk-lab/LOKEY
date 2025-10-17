import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Heart, MessageCircle, SquarePen, Building2, Bookmark, UserPlus, Users, MapPin, TrendingUp, Calendar } from 'lucide-react';
import EditProfileModal from '../components/profile/EditProfileModal';
import { usePosts } from '../context/PostContext';
import PostCard from '../components/posts/PostCard';
import CommentModal from '../components/posts/CommentModal';
import { Post, User } from '../types';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Spinner from '../components/ui/Spinner';
import { useLocalization } from '../context/LocalizationContext';

const USERS_STORAGE_KEY = 'registeredUsers';

const ProfilePage: React.FC = () => {
    const { username } = useParams<{ username?: string }>();
    const { user: currentUser, toggleFollow } = useAuth();
    const { posts } = usePosts();
    const { t } = useLocalization();
    const navigate = useNavigate();
    
    const [profileUser, setProfileUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    const [activeTab, setActiveTab] = useState('Posts');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [commentingPost, setCommentingPost] = useState<Post | null>(null);
    
    useEffect(() => {
        setIsLoading(true);
        let userToDisplay;
        if (username) {
            const registeredUsers: User[] = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
            userToDisplay = registeredUsers.find(u => u.username === username);
        } else {
            userToDisplay = currentUser;
        }
        setProfileUser(userToDisplay || null);
        setIsLoading(false);
    }, [username, currentUser]);
    
    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Spinner /></div>;
    }
    
    if (!profileUser || !currentUser) {
        return <div className="text-center py-16 text-gray-500 dark:text-slate-400">{t('profile.userNotFound')}</div>;
    }

    const registeredUsers: User[] = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
    const followerCount = registeredUsers.filter(u => u.following?.includes(profileUser.id)).length;
    const followingCount = profileUser.following?.length || 0;
    const postsCount = posts.filter(p => p.user.id === profileUser.id).length;
    const checkInsCount = profileUser.checkIns || 0;

    const isOwnProfile = profileUser.id === currentUser.id;
    const isFollowing = currentUser.following?.includes(profileUser.id);

    const userPosts = posts.filter(p => p.user.id === profileUser.id);
    const savedPosts = posts.filter(p => p.isSaved);

    const tabs = [
        { name: 'Posts', label: t('profile.tabs.posts'), icon: Heart },
        { name: 'Trends', label: t('profile.tabs.trends'), icon: TrendingUp },
        { name: 'Events', label: t('profile.tabs.events'), icon: Calendar },
        ...(isOwnProfile ? [{ name: 'Saved', label: t('profile.tabs.saved'), icon: Bookmark }] : []),
    ];

    const StatCard: React.FC<{icon: React.ElementType, value: number, label: string}> = ({ icon: Icon, value, label }) => (
        <div className="text-center p-4 bg-gradient-to-br from-lokey-50 to-accent-50/50 dark:from-slate-700/80 dark:to-slate-800/80 rounded-2xl">
            <Icon className="w-5 h-5 text-lokey-600 dark:text-lokey-400 mx-auto mb-2" />
            <p className="text-xl font-bold text-gray-900 dark:text-slate-100">{value}</p>
            <p className="text-sm text-gray-600 dark:text-slate-400">{label}</p>
        </div>
    );


  return (
    <>
        <div className="px-4 pt-6 sm:px-0">
            {/* Profile Header Card */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl sm:rounded-3xl shadow-lg dark:shadow-none border-b sm:border border-white/20 dark:border-slate-700/50 p-4 sm:p-6 mb-6">
                <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
                    <div className="relative flex-shrink-0">
                        <img src={profileUser.avatar} alt={profileUser.username} className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-lokey-100 dark:ring-lokey-500/30" />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-slate-100">{profileUser.fullName}</h1>
                        <p className="text-gray-600 dark:text-slate-400 mb-2">@{profileUser.username}</p>
                        <p className="text-gray-800 dark:text-slate-200 mt-2 text-sm max-w-md mx-auto md:mx-0">{profileUser.bio || 'No bio yet.'}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center w-full sm:w-auto gap-3">
                       {isOwnProfile ? (
                         <>
                            <button 
                                onClick={() => setIsEditModalOpen(true)}
                                className="flex items-center justify-center space-x-2 px-4 py-2 sm:px-6 sm:py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                            >
                                <SquarePen className="w-4 h-4" />
                                <span className="font-medium text-sm sm:text-base">{t('profile.editProfile')}</span>
                            </button>
                             {profileUser.isBusiness && (
                                <button
                                    onClick={() => navigate('/business/dashboard')}
                                    className="flex items-center justify-center p-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105" 
                                    title={t('profile.business.dashboard')}
                                >
                                    <Building2 className="w-5 h-5" />
                                </button>
                             )}
                         </>
                       ) : (
                         <>
                             <button
                                onClick={() => toggleFollow(profileUser.id)}
                                className={`flex items-center justify-center space-x-2 px-4 py-2 sm:px-6 sm:py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-medium text-sm sm:text-base ${
                                    isFollowing 
                                    ? 'bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-slate-200 hover:bg-gray-300 dark:hover:bg-slate-600'
                                    : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700'
                                }`}
                            >
                                <UserPlus className="w-4 h-4" />
                                <span>{isFollowing ? t('profile.following') : t('profile.follow')}</span>
                            </button>
                             <button className="flex items-center justify-center px-4 py-2 sm:px-6 sm:py-3 bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-200 border border-gray-300 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 font-medium text-sm sm:text-base">
                                {t('profile.message')}
                            </button>
                         </>
                       )}
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                    <StatCard icon={Heart} value={postsCount} label={t('profile.posts')} />
                    <StatCard icon={Users} value={followerCount} label={t('profile.followers')} />
                    <StatCard icon={Users} value={followingCount} label={t('profile.following')} />
                    <StatCard icon={MapPin} value={checkInsCount} label={t('profile.checkIns')} />
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm sm:rounded-2xl p-2 border-y sm:border border-white/20 dark:border-slate-700/50 mb-6">
                <div className="flex space-x-2">
                    {tabs.map(tab => (
                        <button 
                            key={tab.name}
                            onClick={() => setActiveTab(tab.name)}
                            disabled={tab.name === 'Trends' || tab.name === 'Events'}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 flex-1 justify-center font-medium disabled:opacity-50 disabled:cursor-not-allowed ${
                                activeTab === tab.name 
                                ? 'bg-gradient-to-r from-lokey-500 to-accent text-white shadow-lg scale-105'
                                : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/50'
                            }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Grid / List */}
            <div>
                {activeTab === 'Posts' && (
                    <div>
                        {userPosts.length > 0 ? (
                            <div className="grid grid-cols-3 gap-1 sm:gap-2">
                                {userPosts.map(post => (
                                    <div key={post.id} className="aspect-square relative group cursor-pointer">
                                        <img src={post.contentUrl || `https://picsum.photos/seed/${post.id}/300`} alt={post.caption} className="w-full h-full object-cover sm:rounded-lg" />
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 sm:rounded-lg flex items-center justify-center">
                                            <div className="text-white flex items-center space-x-4">
                                                <div className="flex items-center space-x-1">
                                                    <Heart size={20} fill="white"/>
                                                    <span className="font-semibold">{post.likes}</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <MessageCircle size={20} fill="white"/>
                                                    <span className="font-semibold">{post.comments.length}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                             <div className="text-center py-16 text-gray-500 dark:text-slate-400"><p>{isOwnProfile ? t('profile.noPostsYet.own') : t('profile.noPostsYet.other', { name: profileUser.fullName })}</p></div>
                        )}
                    </div>
                )}
                {activeTab === 'Saved' && isOwnProfile && (
                     <div>
                        {savedPosts.length > 0 ? (
                             <div className="space-y-6">
                                {savedPosts.map(post => <PostCard key={post.id} post={post} onCommentClick={setCommentingPost} />)}
                            </div>
                        ) : (
                            <div className="text-center py-16 text-gray-500 dark:text-slate-400"><p>{t('profile.noSavedPosts')}</p></div>
                        )}
                    </div>
                )}
            </div>
        </div>
        {isEditModalOpen && currentUser && (
            <EditProfileModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                user={currentUser}
            />
        )}
        {commentingPost && (
            <CommentModal
              post={commentingPost}
              onClose={() => setCommentingPost(null)}
            />
        )}
    </>
  );
};

export default ProfilePage;