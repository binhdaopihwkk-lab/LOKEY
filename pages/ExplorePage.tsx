import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Search, SlidersHorizontal, Grid3x3, List, TrendingUp, Play, MapPin, Users, Heart, Star } from 'lucide-react';
import { MOCK_POSTS } from '../constants';
import { Post, User } from '../types';
import { useLocalization } from '../context/LocalizationContext';

const trendingHashtags = [
    { name: 'coffeetime', posts: '1,247', rank: 1, trend: '+23%', images: MOCK_POSTS.slice(0, 3).map(p => p.contentUrl) },
    { name: 'rooftopviews', posts: '892', rank: 2, trend: '+18%', images: MOCK_POSTS.slice(3, 6).map(p => p.contentUrl) },
    { name: 'weekendvibes', posts: '2,341', rank: 3, trend: '+45%', images: MOCK_POSTS.slice(6, 9).map(p => p.contentUrl) },
];

const UserBadge = ({ user }: { user: User }) => {
    if (user.isVerified) {
      return <Star className="w-4 h-4 text-lokey-500 fill-current" />;
    }
    return null;
};

const ExplorePage: React.FC = () => {
    const { t } = useLocalization();
    const [activeTab, setActiveTab] = useState('Trending');
    const [searchTerm, setSearchTerm] = useState('');
    const [activePostFilter, setActivePostFilter] = useState('Most Liked');
    const navigate = useNavigate();

    const tabs = [
        { name: 'Trending', icon: TrendingUp, label: t('explore.tabs.trending') },
        { name: 'Videos', icon: Play, label: t('explore.tabs.videos') },
        { name: 'Locations', icon: MapPin, label: t('explore.tabs.locations') },
        { name: 'People', icon: Users, label: t('explore.tabs.people') },
    ];
    
    const postFilters = [
        { key: 'Most Liked', label: t('explore.filters.mostLiked') },
        { key: 'Newest', label: t('explore.filters.newest') },
        { key: 'Images', label: t('explore.filters.images') },
        { key: 'Videos', label: t('explore.filters.videos') },
    ];

    const filteredPosts = useMemo(() => {
        let posts = [...MOCK_POSTS];
        switch (activePostFilter) {
            case 'Most Liked':
                return posts.sort((a, b) => b.likes - a.likes).slice(0, 9);
            case 'Newest':
                 // MOCK_POSTS is roughly in newest-first order. For a real app, you'd use a timestamp.
                 // We'll just take the first 9 as they are the most recent in the mock data.
                return posts.slice(0, 9);
            case 'Images':
                return posts.filter(p => p.type === 'image').slice(0, 9);
            case 'Videos':
                return posts.filter(p => p.type === 'video').slice(0, 9);
            default:
                return posts.slice(0, 9);
        }
    }, [activePostFilter]);

    const handleTabClick = (tabName: string) => {
        if (tabName === 'Locations') {
            navigate('/locations');
        } else {
            setActiveTab(tabName);
        }
    };

    return (
        <div className="sm:py-6">
            {/* Header & Search */}
            <div className="mb-8 px-4 sm:px-6">
                <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-lokey-500 to-accent-500 rounded-2xl flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('explore.title')}</h1>
                </div>

                <div className="relative mb-6">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder={t('explore.discoverPlaceholder')}
                        className="w-full pl-12 pr-20 py-4 input-modern text-gray-700 dark:text-slate-200 placeholder-gray-500 dark:placeholder-slate-400"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                        <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-600 rounded-xl transition-colors duration-200">
                           <SlidersHorizontal className="w-5 h-5 text-gray-500 dark:text-slate-300" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Category Tabs */}
            <div className="px-4 sm:px-6">
              <div className="overflow-x-auto scrollbar-hide -mx-2 px-2">
                  <div className="flex space-x-2 mb-8 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl p-2 border border-white/20 dark:border-slate-700/50 min-w-max">
                      {tabs.map(tab => (
                          <button
                              key={tab.name}
                              onClick={() => handleTabClick(tab.name)}
                              className={`flex items-center space-x-3 px-6 py-3 rounded-xl transition-all duration-300 flex-1 justify-center ${
                                  activeTab === tab.name
                                      ? 'bg-gradient-to-r from-lokey-500 to-accent text-white shadow-lg scale-105'
                                      : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/50'
                              }`}
                          >
                              <tab.icon className="w-5 h-5" />
                              <span className="font-medium font-brand">{tab.label}</span>
                          </button>
                      ))}
                  </div>
              </div>
            </div>
            
            {/* Content Area */}
            {activeTab === 'Trending' && (
                <div className="space-y-12">
                    {/* Trending Posts Section */}
                    <div className="px-4 sm:px-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                             <div className="flex items-baseline space-x-3 mb-4 sm:mb-0">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('explore.trendingPosts')}</h2>
                                <span className="text-gray-500 dark:text-slate-400 text-sm">{t('explore.discoverPopular')}</span>
                            </div>
                            <div className="flex items-center space-x-2 bg-gray-100 dark:bg-slate-700/50 p-1 rounded-lg self-start sm:self-auto">
                                {postFilters.map(filter => (
                                    <button
                                        key={filter.key}
                                        onClick={() => setActivePostFilter(filter.key)}
                                        className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                                            activePostFilter === filter.key
                                                ? 'bg-white dark:bg-slate-600 text-lokey-600 dark:text-white shadow'
                                                : 'text-gray-500 dark:text-slate-300 hover:text-gray-800 dark:hover:text-white'
                                        }`}
                                    >
                                        {filter.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {filteredPosts.map(post => (
                                <div key={post.id} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 overflow-hidden card-hover">
                                    <div className="relative">
                                        <img src={post.contentUrl} alt="Post" className="w-full h-48 object-cover" />
                                        <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1 text-white text-sm font-medium flex items-center space-x-1">
                                            <Heart className="w-4 h-4 inline mr-1 fill-current text-white"/>
                                            <span>{post.likes}</span>
                                        </div>
                                        {post.location && (
                                            <div className="absolute bottom-4 left-4 right-4">
                                                <div className="bg-black/50 backdrop-blur-sm rounded-xl p-3 text-white">
                                                    <div className="flex items-center space-x-2">
                                                        <MapPin className="w-4 h-4" />
                                                        <span className="text-sm font-medium">{post.location}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-4 md:p-5">
                                        <div className="flex items-center space-x-3 mb-3">
                                            <img src={post.user.avatar} alt={post.user.fullName} className="w-8 h-8 rounded-full object-cover" />
                                            <span className="font-medium text-gray-900 dark:text-slate-100 text-sm font-brand">{post.user.fullName}</span>
                                            <UserBadge user={post.user} />
                                        </div>
                                        <p className="text-gray-700 dark:text-slate-300 text-sm line-clamp-2 leading-relaxed">{post.caption}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* Trending Hashtags Section */}
                    <div className="px-4 sm:px-6">
                         <div className="flex items-baseline space-x-3 mb-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('explore.trendingHashtags')}</h2>
                            <span className="text-gray-500 dark:text-slate-400 text-sm">{t('explore.popularThisWeek')}</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {trendingHashtags.map(tag => (
                                <div key={tag.name} className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 p-6 card-hover">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center text-white font-bold text-lg">#</div>
                                            <div>
                                                <h3 className="font-semibold text-gray-900 dark:text-slate-100 font-brand">#{tag.name}</h3>
                                                <p className="text-sm text-gray-600 dark:text-slate-400">{tag.posts} posts</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-gray-900 dark:text-slate-100">#{tag.rank}</div>
                                            <div className="flex items-center space-x-1 text-green-600 text-sm font-medium">
                                                <TrendingUp className="w-4 h-4" />
                                                <span>{tag.trend}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 mb-4">
                                        {tag.images.map((img, i) => (
                                            <img key={i} src={img} alt={`#${tag.name} post ${i}`} className="w-full h-16 object-cover rounded-lg" />
                                        ))}
                                    </div>
                                    <button className="w-full btn-primary text-sm">{t('explore.followHashtag', { tag: tag.name })}</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab !== 'Trending' && (
                <div className="text-center py-20 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-white/20 dark:border-slate-700/50 mx-4 sm:mx-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">{t('explore.comingSoonTitle', { tab: activeTab })}</h3>
                    <p className="text-gray-500 dark:text-slate-400">{t('explore.comingSoonDescription')}</p>
                </div>
            )}
        </div>
    );
};

export default ExplorePage;