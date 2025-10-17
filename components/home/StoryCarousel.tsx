import React from 'react';
import { Story } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { Plus, Sparkles } from 'lucide-react';
import { useLocalization } from '../../context/LocalizationContext';
import { useNavigate } from 'react-router-dom';

interface StoryCarouselProps {
    stories: Story[];
    onStoryClick: (story: Story) => void;
}

const StoryItem: React.FC<{ story: Story, onClick: (story: Story) => void }> = ({ story, onClick }) => {
    const navigate = useNavigate();
    
    const handleClick = () => {
        if (story.isLive) {
            navigate(`/live/${story.user.username}`);
        } else {
            onClick(story);
        }
    };
    
    return (
        <button onClick={handleClick} className="flex-shrink-0 flex flex-col items-center space-y-3 group w-24 text-center">
            <div className="relative">
                <div className={`p-1 rounded-2xl transition-all duration-300 ${story.isViewed && !story.isLive ? 'bg-gray-200 dark:bg-slate-700' : 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 animated-gradient-border'}`}>
                    <img src={story.user.avatar} alt={story.user.fullName} className="w-16 h-16 rounded-xl object-cover border-2 border-white dark:border-slate-800" />
                </div>
                {story.isLive && (
                    <div className="absolute -top-1 -right-1 animate-pulse">
                         <Sparkles className="w-5 h-5 text-accent-400 fill-current" />
                    </div>
                )}
                {story.type === 'video' && !story.isLive && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center">
                            <div className="w-0 h-0 border-l-[6px] border-l-white border-y-4 border-y-transparent ml-0.5"></div>
                        </div>
                    </div>
                )}
            </div>
            <span className="text-xs text-gray-600 dark:text-slate-300 font-medium max-w-full truncate">{story.user.username}</span>
        </button>
    );
};

const StoryCarousel: React.FC<StoryCarouselProps> = ({ stories, onStoryClick }) => {
    const { user: currentUser } = useAuth();
    const { t } = useLocalization();

    if (!currentUser) return null;

    return (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-b border-white/20 dark:border-slate-700/50 py-4">
            <div className="flex space-x-4 overflow-x-auto scrollbar-hide px-4 sm:px-0">
                {/* Your Story Button */}
                <button className="flex-shrink-0 flex flex-col items-center space-y-3 group w-24 text-center">
                    <div className="relative">
                        <div className="w-[4.5rem] h-[4.5rem] rounded-2xl overflow-hidden border-2 border-dashed border-lokey-300 dark:border-slate-600 bg-gradient-to-br from-lokey-50 to-accent-50/50 flex items-center justify-center group-hover:border-lokey-500 transition-all duration-300">
                             <img src={currentUser.avatar} alt="Your Story" className="w-16 h-16 rounded-xl object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-lokey-500 to-accent-500 rounded-full p-2 border-2 border-white dark:border-slate-800 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                            <Plus className="w-4 h-4 text-white" />
                        </div>
                    </div>
                    <span className="text-xs text-gray-600 dark:text-slate-300 font-medium">{t('story.yourStory')}</span>
                </button>

                {/* Other Stories */}
                {stories.map(story => (
                    <StoryItem key={story.id} story={story} onClick={onStoryClick} />
                ))}
            </div>
        </div>
    );
};

export default StoryCarousel;