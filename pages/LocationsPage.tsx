import React, { useState, useRef } from 'react';
import { usePosts } from '../context/PostContext';
import { Post } from '../types';
import MapComponent from '../components/map/MapComponent';
import { MapPin, Search, Navigation, Layers, Star } from 'lucide-react';
import { useLocalization } from '../context/LocalizationContext';

const locationsFilters = [
    { name: 'All', emoji: '🌍' },
    { name: 'Coffee', emoji: '☕️' },
    { name: 'Nightlife', emoji: '🍻' },
    { name: 'Fitness', emoji: '💪' },
    { name: 'Nature', emoji: '🌳' },
    { name: 'Culture', emoji: '🎨' },
    { name: 'Food', emoji: '🍽️' },
    { name: 'Shopping', emoji: '🛍️' },
];

const MapLegend: React.FC<{count: number}> = ({count}) => {
    const { t } = useLocalization();
    return (
     <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20 dark:border-slate-700/50 max-w-xs z-10">
        <h4 className="font-semibold text-gray-900 dark:text-slate-100 mb-3 font-brand">{t('locations.legend.title')}</h4>
        <div className="space-y-2">
            <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white dark:border-slate-800"></div>
                <span className="text-sm text-gray-600 dark:text-slate-300">{t('locations.legend.yourLocation')}</span>
            </div>
            <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-gradient-to-r from-lokey-500 to-accent-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-slate-300">{t('locations.legend.business')}</span>
            </div>
            <div className="flex items-center space-x-3">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="text-sm text-gray-600 dark:text-slate-300">{t('locations.legend.verified')}</span>
            </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200/50 dark:border-slate-700/50">
            <p className="text-xs text-gray-500 dark:text-slate-400">{t('locations.legend.count', { count })}</p>
        </div>
    </div>
    )
};


const LocationsPage: React.FC = () => {
    const { posts } = usePosts();
    const { t } = useLocalization();
    const [activeFilter, setActiveFilter] = useState('All');
    const locationPosts = posts.filter(p => p.coordinates);
    const mapRef = useRef<any>(null);

    return (
        <div className="h-full flex flex-col bg-gray-50 dark:bg-slate-900">
            {/* Header / Controls */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-b border-white/20 dark:border-slate-700/50 p-4 md:p-6">
                 <div className="max-w-6xl mx-auto">
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center">
                            <MapPin className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('locations.mapDiscovery')}</h1>
                    </div>
                    <div className="flex items-center space-x-2 md:space-x-4 mb-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder={t('locations.searchPlaceholder')}
                                className="w-full pl-12 pr-4 py-3 input-modern text-gray-700 dark:text-slate-200 placeholder-gray-500 dark:placeholder-slate-400"
                            />
                        </div>
                        <button className="p-3 bg-gradient-to-r from-lokey-500 to-accent-500 text-white rounded-xl hover:from-lokey-600 hover:to-accent-600 transition-all duration-300 shadow-lg" title={t('locations.centerTooltip')}>
                            <Navigation className="w-5 h-5" />
                        </button>
                        <button className="p-3 bg-white dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600 rounded-xl transition-colors duration-200 border border-gray-200 dark:border-slate-600">
                           <Layers className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                        </button>
                    </div>
                    <div className="flex overflow-x-auto space-x-3 pb-2 scrollbar-hide -mx-4 px-4">
                        {locationsFilters.map(filter => (
                             <button 
                                key={filter.name}
                                onClick={() => setActiveFilter(filter.name)}
                                className={`flex items-center space-x-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all duration-300 ${
                                    activeFilter === filter.name
                                        ? 'bg-gradient-to-r from-lokey-500 to-accent text-white shadow-lg scale-105'
                                        : 'bg-white/50 dark:bg-slate-700/50 text-gray-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-600/50 border border-white/20 dark:border-slate-600/50'
                                }`}
                            >
                                <span>{filter.emoji}</span>
                                <span className="text-sm font-medium">{filter.name}</span>
                            </button>
                        ))}
                    </div>
                 </div>
            </div>
            
            {/* Map Area */}
            <div className="flex-1 relative">
                <MapComponent posts={locationPosts} mapRef={mapRef} />
                <MapLegend count={locationPosts.length} />
            </div>
        </div>
    );
};

export default LocationsPage;