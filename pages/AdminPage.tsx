import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Post, SubscriptionPlan } from '../types';
import { Shield, CheckCircle, XCircle, Trash2, Building2, Clock, Users, FileText, Star, ArrowUp, ArrowDown, CreditCard, Settings as SettingsIcon, Video, List } from 'lucide-react';
import { useLocalization } from '../context/LocalizationContext';
import { usePosts } from '../context/PostContext';
import { Link } from 'react-router-dom';

const parseTimestamp = (timestamp: string): Date => {
    const now = new Date();
    if (timestamp === 'Just now') return now;
    
    const value = parseInt(timestamp);
    if (isNaN(value)) return new Date(0);

    if (timestamp.includes('m ago')) {
        now.setMinutes(now.getMinutes() - value);
    } else if (timestamp.includes('h ago')) {
        now.setHours(now.getHours() - value);
    } else if (timestamp.includes('d ago')) {
        now.setDate(now.getDate() - value);
    } else {
        return new Date(0); // Fallback for unparsable dates
    }
    return now;
};

// Helper function to format currency
const formatPrice = (price: string, locale: string) => {
    // This is a simplified price parser for mock data like "500.000 VNĐ" or "500000"
    const numberPrice = parseInt(price.replace(/\D/g, ''), 10);
    if (isNaN(numberPrice)) return price;
    if (locale !== 'vi') {
        return numberPrice.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + ' VNĐ';
    }
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(numberPrice);
};


const AdminPage: React.FC = () => {
    const { 
        users, 
        toggleVerifyUser, 
        deleteUsers, 
        approveBusinessAccount, 
        rejectBusinessAccount,
        verifyUsers,
        pendingSubscriptions,
        subscriptionHistory,
        approveSubscription,
        rejectSubscription,
        subscriptionPlans,
        paymentConfig,
        updateSubscriptionPlans,
        updatePaymentConfig
    } = useAuth();
    const { posts, deletePosts: deletePostsContext } = usePosts();
    const { t, locale } = useLocalization();
    const [mainTab, setMainTab] = useState('users'); // 'users', 'posts', or 'subscriptions'

    // State for User Management
    const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
    const [userSearchTerm, setUserSearchTerm] = useState('');
    const [userFilterTab, setUserFilterTab] = useState('all');

    // State for Post Management
    const [selectedPostIds, setSelectedPostIds] = useState<string[]>([]);
    const [postSearchTerm, setPostSearchTerm] = useState('');
    const [postTypeFilter, setPostTypeFilter] = useState('all');
    const [postDateFilter, setPostDateFilter] = useState('all');
    const [postSort, setPostSort] = useState({ key: 'posted', direction: 'desc' });

    // State for Admin Settings
    const [editablePlans, setEditablePlans] = useState<SubscriptionPlan[]>([]);
    const [editableConfig, setEditableConfig] = useState({ accountName: '', accountNumber: '', bankId: '' });
    const [planSort, setPlanSort] = useState<{ key: 'name' | 'duration' | 'price', direction: 'asc' | 'desc' }>({ key: 'name', direction: 'asc' });


    // Load editable state when switching to settings tab or on initial load
    useEffect(() => {
        if (mainTab === 'settings') {
            setEditablePlans(subscriptionPlans);
            setEditableConfig(paymentConfig);
        }
    }, [mainTab, subscriptionPlans, paymentConfig]);


    // Memoized calculations for users
    const filteredUsers = useMemo(() => {
        let filtered = users.filter(u => u.username.toLowerCase().includes(userSearchTerm.toLowerCase()) || u.fullName.toLowerCase().includes(userSearchTerm.toLowerCase()));
        
        if (userFilterTab === 'pending') {
            filtered = filtered.filter(u => u.isBusinessPending);
        } else if (userFilterTab === 'business') {
            filtered = filtered.filter(u => u.isBusiness);
        } else if (userFilterTab === 'verified') {
            filtered = filtered.filter(u => u.isVerified);
        }

        return filtered;
    }, [users, userSearchTerm, userFilterTab]);

    // Memoized calculations for posts
    const filteredPosts = useMemo(() => {
        let tempPosts = [...posts];

        if (postSearchTerm) {
            tempPosts = tempPosts.filter(p => 
                p.caption.toLowerCase().includes(postSearchTerm.toLowerCase()) ||
                p.user.fullName.toLowerCase().includes(postSearchTerm.toLowerCase())
            );
        }

        if (postTypeFilter !== 'all') {
            tempPosts = tempPosts.filter(p => p.type === postTypeFilter);
        }
        
        if (postDateFilter !== 'all') {
            const now = new Date();
            const daysToSubtract = postDateFilter === '7days' ? 7 : 30;
            const cutoffDate = new Date();
            cutoffDate.setDate(now.getDate() - daysToSubtract);
            
            tempPosts = tempPosts.filter(p => {
                const postDate = parseTimestamp(p.timestamp);
                return postDate >= cutoffDate;
            });
        }
        
        tempPosts.sort((a, b) => {
            let valA: string | Date, valB: string | Date;
            if (postSort.key === 'author') {
                valA = a.user.fullName.toLowerCase();
                valB = b.user.fullName.toLowerCase();
            } else { // 'posted'
                valA = parseTimestamp(a.timestamp);
                valB = parseTimestamp(b.timestamp);
            }

            if (valA < valB) return postSort.direction === 'asc' ? -1 : 1;
            if (valA > valB) return postSort.direction === 'asc' ? 1 : -1;
            return 0;
        });

        return tempPosts;
    }, [posts, postSearchTerm, postTypeFilter, postDateFilter, postSort]);
    
    // Memoized calculations for sorted subscription plans
    const sortedEditablePlans = useMemo(() => {
        const sortablePlans = [...editablePlans];
        sortablePlans.sort((a, b) => {
            if (planSort.key === 'price') {
                const priceA = parseInt(a.price, 10) || 0;
                const priceB = parseInt(b.price, 10) || 0;
                if (priceA < priceB) return planSort.direction === 'asc' ? -1 : 1;
                if (priceA > priceB) return planSort.direction === 'asc' ? 1 : -1;
                return 0;
            } else { // For name and duration (string comparison)
                const valA = a[planSort.key].toLowerCase();
                const valB = b[planSort.key].toLowerCase();
                if (valA < valB) return planSort.direction === 'asc' ? -1 : 1;
                if (valA > valB) return planSort.direction === 'asc' ? 1 : -1;
                return 0;
            }
        });
        return sortablePlans;
    }, [editablePlans, planSort]);


    // Handlers for User Management
    const handleSelectUser = (userId: string) => {
        setSelectedUserIds(prev => 
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };

    const handleSelectAllUsers = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedUserIds(filteredUsers.map(u => u.id));
        } else {
            setSelectedUserIds([]);
        }
    };

    const handleDeleteSelectedUsers = () => {
        if (window.confirm(t('admin.confirmDelete', { count: selectedUserIds.length }))) {
            deleteUsers(selectedUserIds);
            setSelectedUserIds([]);
        }
    };

    const handleVerifySelectedUsers = () => {
        verifyUsers(selectedUserIds);
        setSelectedUserIds([]);
    };

    // Handlers for Post Management
    const handleSelectPost = (postId: string) => {
        setSelectedPostIds(prev => 
            prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
        );
    };
    
    const handleSelectAllPosts = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedPostIds(filteredPosts.map(p => p.id));
        } else {
            setSelectedPostIds([]);
        }
    };

    const handleDeleteSelectedPosts = () => {
        if (window.confirm(t('admin.postManagement.confirmDelete', { count: selectedPostIds.length }))) {
            deletePostsContext(selectedPostIds);
            setSelectedPostIds([]);
        }
    };
    
    const handlePostSort = (key: string) => {
        if (postSort.key === key) {
            setPostSort({ key, direction: postSort.direction === 'asc' ? 'desc' : 'asc' });
        } else {
            setPostSort({ key, direction: 'desc' });
        }
    };

    // Handlers for Plan Management
    const handlePlanSort = (key: 'name' | 'duration' | 'price') => {
        setPlanSort(prevSort => ({
            key,
            direction: prevSort.key === key && prevSort.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const handlePlanChange = (key: string, field: string, value: string) => {
        setEditablePlans(prevPlans => prevPlans.map(p =>
            p.key === key ? { ...p, [field]: value } : p
        ));
    };

    const handleAddPlan = () => {
        setEditablePlans([...editablePlans, { key: `new_${Date.now()}`, name: '', duration: '', price: '' }]);
    };

    const handleDeletePlan = (key: string) => {
        setEditablePlans(prevPlans => prevPlans.filter(p => p.key !== key));
    };

    const handleSavePlans = () => {
        const finalPlans = editablePlans.filter(p => p.name && p.duration && p.price).map((p) => ({
        ...p,
        key: p.key.startsWith('new_') ? p.name.toLowerCase().replace(/\s+/g, '-') : p.key
        }));
        updateSubscriptionPlans(finalPlans);
        alert('Subscription plans updated!');
    };

    // Handlers for Payment Config
    const handleConfigChange = (field: string, value: string) => {
        setEditableConfig(prev => ({...prev, [field]: value}));
    };

    const handleSaveConfig = () => {
        updatePaymentConfig(editableConfig);
        alert('Payment configuration updated!');
    };


    const stats = {
        totalUsers: users.length,
        totalPosts: posts.length,
        business: users.filter(u => u.isBusiness).length,
        pending: users.filter(u => u.isBusinessPending).length + pendingSubscriptions.length,
        totalTransactions: subscriptionHistory.length,
    };

    const userTabs = [
        { key: 'all', label: t('admin.tabs.allUsers'), count: users.length },
        { key: 'pending', label: t('admin.tabs.pendingRequests'), count: stats.pending },
        { key: 'business', label: t('admin.tabs.businessAccounts'), count: stats.business },
        { key: 'verified', label: t('admin.tabs.verifiedUsers') }
    ];

    const StatCard: React.FC<{ icon: React.ElementType, title: string, value: number, color: string }> = ({ icon: Icon, title, value, color }) => (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-6 rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 flex items-center space-x-4 card-hover">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
                <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{value}</p>
            </div>
        </div>
    );
    
    const SortableHeader: React.FC<{ sortKey: string, title: string }> = ({ sortKey, title }) => (
        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer" onClick={() => handlePostSort(sortKey)}>
            <div className="flex items-center">
                <span>{title}</span>
                {postSort.key === sortKey && (postSort.direction === 'asc' ? <ArrowUp size={14} className="ml-1" /> : <ArrowDown size={14} className="ml-1" />)}
            </div>
        </th>
    );

    const PlanSortableHeader: React.FC<{ sortKey: 'name' | 'duration' | 'price', title: string }> = ({ sortKey, title }) => (
        <th className="py-2 px-2 text-left text-sm font-semibold text-gray-600 dark:text-slate-300 cursor-pointer" onClick={() => handlePlanSort(sortKey)}>
            <div className="flex items-center">
                <span>{title}</span>
                {planSort.key === sortKey && (planSort.direction === 'asc' ? <ArrowUp size={14} className="ml-1" /> : <ArrowDown size={14} className="ml-1" />)}
            </div>
        </th>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('admin.title')}</h1>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard icon={Users} title={t('admin.stats.totalUsers')} value={stats.totalUsers} color="bg-gradient-to-br from-blue-500 to-indigo-600" />
                <StatCard icon={FileText} title={t('admin.stats.totalPosts')} value={stats.totalPosts} color="bg-gradient-to-br from-purple-500 to-pink-600" />
                <StatCard icon={Building2} title={t('admin.stats.businessAccounts')} value={stats.business} color="bg-gradient-to-br from-green-500 to-emerald-600" />
                <Link to="/admin/transactions" className="block">
                    <StatCard icon={List} title={t('admin.stats.transactionHistory')} value={stats.totalTransactions} color="bg-gradient-to-br from-yellow-500 to-amber-600" />
                </Link>
            </div>

            {/* Main Tabs */}
            <div className="border-b border-gray-200 dark:border-slate-700">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button
                        onClick={() => setMainTab('users')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${mainTab === 'users' ? 'border-lokey-500 text-lokey-600 dark:text-lokey-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >{t('admin.tabs.userManagement')}</button>
                    <button
                        onClick={() => setMainTab('posts')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${mainTab === 'posts' ? 'border-lokey-500 text-lokey-600 dark:text-lokey-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >{t('admin.tabs.postManagement')}</button>
                    <button
                        onClick={() => setMainTab('subscriptions')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${mainTab === 'subscriptions' ? 'border-lokey-500 text-lokey-600 dark:text-lokey-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >{t('admin.tabs.subscriptions')}</button>
                     <button
                        onClick={() => setMainTab('settings')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${mainTab === 'settings' ? 'border-lokey-500 text-lokey-600 dark:text-lokey-400' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >{t('admin.tabs.settings')}</button>
                </nav>
            </div>

            {/* User Management Section */}
            {mainTab === 'users' && (
                <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 overflow-hidden">
                    <div className="p-4 md:p-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                            <input
                                type="text"
                                placeholder={t('admin.searchPlaceholder')}
                                value={userSearchTerm}
                                onChange={(e) => setUserSearchTerm(e.target.value)}
                                className="input-modern md:max-w-xs"
                            />
                             {selectedUserIds.length > 0 && (
                                <div className="flex items-center space-x-2 p-2 bg-gray-100 dark:bg-slate-700 rounded-lg">
                                    <span className="text-sm text-gray-600 dark:text-slate-300 font-medium px-2">{t('admin.selectedCount', { count: selectedUserIds.length })}</span>
                                    <button onClick={handleVerifySelectedUsers} className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-green-700 bg-green-100 hover:bg-green-200 rounded-md transition-colors"><CheckCircle size={14} /><span>{t('admin.actions.verify')}</span></button>
                                    <button onClick={handleDeleteSelectedUsers} className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-100 hover:bg-red-200 rounded-md transition-colors"><Trash2 size={14} /><span>{t('admin.actions.delete')}</span></button>
                                </div>
                            )}
                        </div>
                        <div className="mt-4 border-b border-gray-200 dark:border-slate-700">
                            <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                                {userTabs.map(tab => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setUserFilterTab(tab.key)}
                                        className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                                            userFilterTab === tab.key
                                                ? 'border-lokey-500 text-lokey-600 dark:text-lokey-400'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-600'
                                        }`}
                                    >
                                        {tab.label} {typeof tab.count !== 'undefined' && `(${tab.count})`}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                            <thead className="bg-gray-50 dark:bg-slate-700/50">
                                <tr>
                                    <th scope="col" className="p-4"><input type="checkbox" onChange={handleSelectAllUsers} checked={selectedUserIds.length > 0 && selectedUserIds.length === filteredUsers.length} className="checkbox" /></th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.table.user')}</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.table.status')}</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.table.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                                {filteredUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/50">
                                        <td className="p-4"><input type="checkbox" checked={selectedUserIds.includes(user.id)} onChange={() => handleSelectUser(user.id)} className="checkbox"/></td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <img className="h-10 w-10 rounded-full object-cover" src={user.avatar} alt={user.fullName} />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-slate-100 flex items-center">
                                                        {user.fullName} {user.isVerified && <Star className="ml-2 w-4 h-4 text-lokey-500 fill-current" />}
                                                    </div>
                                                    <div className="text-sm text-gray-500 dark:text-slate-400">@{user.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {user.isBusinessPending ? (
                                                 <span className="badge-warning"><Clock className="w-3 h-3 mr-1" />{t('admin.status.pending')}</span>
                                            ) : user.isBusiness ? (
                                                <span className="badge-success"><Building2 className="w-3 h-3 mr-1" />{t('admin.status.business')}</span>
                                            ) : (
                                                <span className="badge-secondary">{t('admin.status.personal')}</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            {user.isBusinessPending ? (
                                                <div className="flex items-center space-x-2">
                                                    <button onClick={() => approveBusinessAccount(user.id)} className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"><CheckCircle size={20} /></button>
                                                    <button onClick={() => rejectBusinessAccount(user.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"><XCircle size={20} /></button>
                                                </div>
                                            ) : (
                                                <button onClick={() => toggleVerifyUser(user.id)} className={`font-semibold ${user.isVerified ? 'text-gray-400 hover:text-gray-600' : 'text-lokey-600 hover:text-lokey-800'}`}>
                                                    {user.isVerified ? t('admin.actions.unverify') : t('admin.actions.verify')}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            
            {/* Post Management Section */}
            {mainTab === 'posts' && (
                 <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 overflow-hidden">
                    <div className="p-4 md:p-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                             <div className="flex flex-col md:flex-row md:items-center gap-4">
                                <input
                                    type="text"
                                    placeholder={t('admin.postManagement.searchPlaceholder')}
                                    value={postSearchTerm}
                                    onChange={(e) => setPostSearchTerm(e.target.value)}
                                    className="input-modern w-full md:max-w-xs"
                                />
                                <div className="flex items-center gap-2">
                                    <select value={postTypeFilter} onChange={e => setPostTypeFilter(e.target.value)} className="input-modern py-2">
                                        <option value="all">{t('admin.postManagement.filter.all')}</option>
                                        <option value="image">{t('admin.postManagement.filter.image')}</option>
                                        <option value="video">{t('admin.postManagement.filter.video')}</option>
                                    </select>
                                    <select value={postDateFilter} onChange={e => setPostDateFilter(e.target.value)} className="input-modern py-2">
                                        <option value="all">{t('admin.postManagement.filter.allTime')}</option>
                                        <option value="7days">{t('admin.postManagement.filter.last7Days')}</option>
                                        <option value="30days">{t('admin.postManagement.filter.lastMonth')}</option>
                                    </select>
                                </div>
                             </div>
                             {selectedPostIds.length > 0 && (
                                <div className="flex items-center space-x-2 p-2 bg-gray-100 dark:bg-slate-700 rounded-lg">
                                    <span className="text-sm text-gray-600 dark:text-slate-300 font-medium px-2">{t('admin.selectedCount', { count: selectedPostIds.length })}</span>
                                    <button onClick={handleDeleteSelectedPosts} className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-100 hover:bg-red-200 rounded-md transition-colors"><Trash2 size={14} /><span>{t('admin.postManagement.deleteSelected')}</span></button>
                                </div>
                            )}
                        </div>
                    </div>
                     <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                            <thead className="bg-gray-50 dark:bg-slate-700/50">
                                <tr>
                                    <th scope="col" className="p-4"><input type="checkbox" onChange={handleSelectAllPosts} checked={selectedPostIds.length > 0 && selectedPostIds.length === filteredPosts.length}/></th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.postManagement.table.post')}</th>
                                    <SortableHeader sortKey="author" title={t('admin.postManagement.table.author')} />
                                    <SortableHeader sortKey="posted" title={t('admin.postManagement.table.posted')} />
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.postManagement.table.actions')}</th>
                                </tr>
                            </thead>
                             <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                                {filteredPosts.map(post => (
                                    <tr key={post.id}>
                                        <td className="p-4"><input type="checkbox" checked={selectedPostIds.includes(post.id)} onChange={() => handleSelectPost(post.id)} /></td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                {post.contentUrl && post.type === 'image' ? (
                                                    <img src={post.contentUrl} alt="Post preview" className="w-16 h-10 rounded-md object-cover mr-4 flex-shrink-0" />
                                                ) : post.contentUrl && post.type === 'video' ? (
                                                    <div className="w-16 h-10 rounded-md bg-gray-200 dark:bg-slate-700 flex items-center justify-center mr-4 flex-shrink-0">
                                                        <Video className="w-5 h-5 text-gray-500" />
                                                    </div>
                                                ) : <div className="w-16 h-10 mr-4 flex-shrink-0"></div>}
                                                <span className="text-sm text-gray-700 dark:text-slate-300 line-clamp-2 max-w-xs">{post.caption}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{post.user.fullName}</div>
                                            <div className="text-sm text-gray-500 dark:text-slate-400">@{post.user.username}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">{post.timestamp}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button onClick={() => handleDeleteSelectedPosts()} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                             </tbody>
                        </table>
                     </div>
                 </div>
            )}

            {/* Subscription Management Section */}
            {mainTab === 'subscriptions' && (
                <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 overflow-hidden">
                    <div className="p-4 md:p-6 border-b border-gray-200 dark:border-slate-700">
                        <div className="flex items-center space-x-3">
                            <CreditCard className="w-6 h-6 text-gray-700 dark:text-slate-300"/>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('admin.subscriptionManagement.title')}</h3>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                            <thead className="bg-gray-50 dark:bg-slate-700/50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.table.user')}</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.subscriptionManagement.table.plan')}</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.subscriptionManagement.table.transferInfo')}</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.subscriptionManagement.table.requested')}</th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('admin.table.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                                {pendingSubscriptions.length > 0 ? pendingSubscriptions.map(sub => (
                                    <tr key={sub.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <img className="h-10 w-10 rounded-full object-cover" src={sub.user.avatar} alt={sub.user.fullName} />
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{sub.user.fullName}</div>
                                                    <div className="text-sm text-gray-500 dark:text-slate-400">@{sub.user.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{sub.planName}</div>
                                            <div className="text-sm text-gray-500 dark:text-slate-400">{formatPrice(sub.price, locale)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-mono text-xs bg-gray-100 dark:bg-slate-700 p-2 rounded-md">
                                                UPGRADE {sub.planKey.toUpperCase()} {sub.user.username}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">{sub.timestamp}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center justify-center space-x-3">
                                                <button onClick={() => approveSubscription(sub.id)} className="p-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-full transition-colors" title={t('admin.subscriptionManagement.approve')}><CheckCircle size={18} /></button>
                                                <button onClick={() => rejectSubscription(sub.id)} className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-full transition-colors" title={t('admin.subscriptionManagement.reject')}><XCircle size={18} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="text-center py-12 text-gray-500 dark:text-slate-400">No pending subscriptions.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Admin Settings Section */}
            {mainTab === 'settings' && (
                <div className="space-y-6">
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 p-6">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 font-brand mb-4">{t('admin.settings.plans.title')}</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr>
                                        <PlanSortableHeader sortKey="name" title={t('admin.settings.plans.name')} />
                                        <PlanSortableHeader sortKey="duration" title={t('admin.settings.plans.duration')} />
                                        <PlanSortableHeader sortKey="price" title={t('admin.settings.plans.price')} />
                                        <th className="py-2 px-2 text-center text-sm font-semibold text-gray-600 dark:text-slate-300">{t('admin.settings.plans.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedEditablePlans.map((plan) => (
                                        <tr key={plan.key}>
                                            <td className="p-1"><input type="text" value={plan.name} onChange={e => handlePlanChange(plan.key, 'name', e.target.value)} className="input-modern w-full" placeholder="e.g., Monthly"/></td>
                                            <td className="p-1"><input type="text" value={plan.duration} onChange={e => handlePlanChange(plan.key, 'duration', e.target.value)} className="input-modern w-full" placeholder="e.g., 1 Month Access"/></td>
                                            <td className="p-1"><input type="number" value={plan.price} onChange={e => handlePlanChange(plan.key, 'price', e.target.value)} className="input-modern w-full" placeholder="e.g., 100000"/></td>
                                            <td className="p-1 text-center"><button onClick={() => handleDeletePlan(plan.key)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full"><Trash2 size={16} /></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mt-4 flex justify-end space-x-2">
                            <button onClick={handleAddPlan} className="px-4 py-2 bg-gray-200 dark:bg-slate-600 text-gray-800 dark:text-slate-100 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-slate-500 transition-colors">{t('admin.settings.plans.add')}</button>
                            <button onClick={handleSavePlans} className="btn-primary">{t('admin.settings.plans.save')}</button>
                        </div>
                    </div>

                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 p-6">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 font-brand mb-4">{t('admin.settings.payment.title')}</h3>
                        <div className="space-y-4 max-w-lg">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">{t('admin.settings.payment.accountName')}</label>
                                <input type="text" value={editableConfig.accountName} onChange={e => handleConfigChange('accountName', e.target.value)} className="input-modern w-full mt-1"/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">{t('admin.settings.payment.accountNumber')}</label>
                                <input type="text" value={editableConfig.accountNumber} onChange={e => handleConfigChange('accountNumber', e.target.value)} className="input-modern w-full mt-1"/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">{t('admin.settings.payment.bankId')}</label>
                                <input type="text" value={editableConfig.bankId} onChange={e => handleConfigChange('bankId', e.target.value)} className="input-modern w-full mt-1"/>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <button onClick={handleSaveConfig} className="btn-primary">{t('admin.settings.payment.save')}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPage;