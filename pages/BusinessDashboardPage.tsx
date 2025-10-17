import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';
import { BarChart2, Users, Heart, MessageCircle, FileText, Settings, Building2, TrendingUp, DollarSign } from 'lucide-react';
import { useLocalization } from '../context/LocalizationContext';

const BusinessDashboardPage: React.FC = () => {
    const { user } = useAuth();
    const { posts } = usePosts();
    const { t } = useLocalization();
    const [activeTab, setActiveTab] = useState('overview');

    const businessPosts = useMemo(() => {
        return posts.filter(p => p.user.id === user?.id);
    }, [posts, user]);

    const stats = useMemo(() => {
        const totalLikes = businessPosts.reduce((sum, post) => sum + post.likes, 0);
        const totalComments = businessPosts.reduce((sum, post) => sum + post.comments.length, 0);
        const totalPosts = businessPosts.length;
        const followers = 1234; // Mock data
        const profileViews = 5678; // Mock data
        const engagementRate = totalPosts > 0 ? ((totalLikes + totalComments) / (followers * totalPosts)) * 100 : 0;

        return {
            totalLikes,
            totalComments,
            totalPosts,
            followers,
            profileViews,
            engagementRate
        };
    }, [businessPosts]);

    if (!user) {
        return null;
    }

    const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string | number, color: string, change?: string }> = 
        ({ icon: Icon, title, value, color, change }) => (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-6 rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 flex flex-col justify-between card-hover">
            <div className="flex items-center justify-between text-gray-500 dark:text-slate-400">
                <p className="font-medium">{title}</p>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
                    <Icon className="w-5 h-5 text-white" />
                </div>
            </div>
            <div className="mt-4">
                <p className="text-3xl font-bold text-gray-900 dark:text-slate-100">{value}</p>
                {change && (
                    <p className="text-sm text-green-600 dark:text-green-400 flex items-center mt-1">
                        <TrendingUp className="w-4 h-4 mr-1"/> {change}
                    </p>
                )}
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('businessDashboard.title')}</h1>
                    <p className="text-gray-600 dark:text-slate-400">{t('businessDashboard.welcome', { name: user.fullName })}</p>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard icon={Users} title={t('businessDashboard.stats.followers')} value={stats.followers.toLocaleString()} color="bg-blue-500" change="+12 this week" />
                <StatCard icon={Heart} title={t('businessDashboard.stats.totalLikes')} value={stats.totalLikes.toLocaleString()} color="bg-red-500" />
                <StatCard icon={MessageCircle} title={t('businessDashboard.stats.totalComments')} value={stats.totalComments.toLocaleString()} color="bg-green-500" />
                <StatCard icon={FileText} title={t('businessDashboard.stats.totalPosts')} value={stats.totalPosts} color="bg-purple-500" />
                <StatCard icon={BarChart2} title={t('businessDashboard.stats.engagementRate')} value={`${stats.engagementRate.toFixed(2)}%`} color="bg-yellow-500" />
                <StatCard icon={DollarSign} title={t('businessDashboard.stats.revenue')} value="$0.00" color="bg-teal-500" change="Coming soon" />
            </div>

            {/* Tabs */}
             <div className="border-b border-gray-200 dark:border-slate-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('overview')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${activeTab === 'overview' ? 'border-lokey-500 text-lokey-600 dark:text-lokey-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        {t('businessDashboard.tabs.overview')}
                    </button>
                    <button onClick={() => setActiveTab('posts')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${activeTab === 'posts' ? 'border-lokey-500 text-lokey-600 dark:text-lokey-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        {t('businessDashboard.tabs.posts')}
                    </button>
                    <button onClick={() => setActiveTab('settings')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${activeTab === 'settings' ? 'border-lokey-500 text-lokey-600 dark:text-lokey-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        {t('businessDashboard.tabs.settings')}
                    </button>
                </nav>
            </div>
            
            {/* Content Area */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 p-6">
                 {activeTab === 'overview' && (
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-4">{t('businessDashboard.recentActivity')}</h3>
                        <p className="text-gray-600 dark:text-slate-400">{t('businessDashboard.comingSoon')}</p>
                    </div>
                 )}
                 {activeTab === 'posts' && (
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-4">{t('businessDashboard.yourPosts')}</h3>
                        {businessPosts.length > 0 ? (
                             <ul className="divide-y divide-gray-200 dark:divide-slate-700">
                                {businessPosts.slice(0, 5).map(post => (
                                    <li key={post.id} className="py-4 flex items-center justify-between">
                                        <p className="text-sm text-gray-800 dark:text-slate-200 truncate max-w-md">{post.caption}</p>
                                        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-slate-400">
                                            <span className="flex items-center"><Heart size={14} className="mr-1"/> {post.likes}</span>
                                            <span className="flex items-center"><MessageCircle size={14} className="mr-1"/> {post.comments.length}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-600 dark:text-slate-400">{t('businessDashboard.noPosts')}</p>
                        )}
                    </div>
                 )}
                 {activeTab === 'settings' && (
                     <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-4">{t('businessDashboard.businessSettings')}</h3>
                        <p className="text-gray-600 dark:text-slate-400">{t('businessDashboard.comingSoon')}</p>
                    </div>
                 )}
            </div>
        </div>
    );
};

export default BusinessDashboardPage;
