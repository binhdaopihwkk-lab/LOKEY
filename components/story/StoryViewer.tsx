import React, { useState, useEffect, useRef } from 'react';
import { Story } from '../../types';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface StoryViewerProps {
  stories: Story[];
  initialStoryId: string;
  onClose: () => void;
}

const StoryViewer: React.FC<StoryViewerProps> = ({ stories, initialStoryId, onClose }) => {
  const [currentUserIndex, setCurrentUserIndex] = useState(() => stories.findIndex(s => s.id === initialStoryId));
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);

  const currentUserStory = stories[currentUserIndex];

  const resetTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setProgress(0);
    timerRef.current = window.setInterval(() => {
      setProgress(prev => prev + 1);
    }, 50); // Corresponds to a 5-second story duration (100 * 50ms)
  };

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentUserIndex]);

  useEffect(() => {
    if (progress >= 100) {
      goToNextStory();
    }
  }, [progress]);
  
  const goToNextStory = () => {
    if (currentUserIndex < stories.length - 1) {
      setCurrentUserIndex(prev => prev + 1);
    } else {
      onClose(); // Close if it's the last story
    }
  };

  const goToPrevStory = () => {
    if (currentUserIndex > 0) {
      setCurrentUserIndex(prev => prev - 1);
    }
  };
  
  const handleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, currentTarget } = e;
    const { left, width } = currentTarget.getBoundingClientRect();
    const tapPosition = clientX - left;
    
    // If tap is in the left 40% of the screen, go back. Otherwise, go forward.
    if (tapPosition < width * 0.4) {
      goToPrevStory();
    } else {
      goToNextStory();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center" onClick={handleTap}>
        <div className="absolute top-4 left-4 right-4 flex items-center space-x-2 z-10">
            {stories.map((_, index) => (
                <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-white transition-all duration-50" 
                        style={{ 
                            width: `${index < currentUserIndex ? 100 : (index === currentUserIndex ? progress : 0)}%` 
                        }}
                    />
                </div>
            ))}
        </div>

        <div className="absolute top-8 left-4 flex items-center space-x-3 z-10">
            <img src={currentUserStory.user.avatar} alt={currentUserStory.user.username} className="w-10 h-10 rounded-full object-cover" />
            <span className="text-white font-semibold">{currentUserStory.user.username}</span>
        </div>
        
        <button onClick={(e) => { e.stopPropagation(); onClose(); }} className="absolute top-6 right-4 text-white p-2 z-10">
            <X size={32} />
        </button>

        <div className="relative w-full max-w-md h-full flex items-center justify-center">
            {currentUserStory.type === 'image' && (
                <img src={currentUserStory.url} className="max-h-[80vh] w-auto object-contain rounded-lg" alt="Story content" />
            )}
            {currentUserStory.type === 'video' && (
                <video src={currentUserStory.url} autoPlay loop className="max-h-[80vh] w-auto object-contain rounded-lg" />
            )}
        </div>
        
        {/* Navigation buttons (hidden on mobile, useful for desktop) */}
        <button onClick={(e) => { e.stopPropagation(); goToPrevStory(); }} className="absolute left-2 top-1/2 -translate-y-1/2 text-white bg-black/30 p-2 rounded-full hidden md:block">
            <ChevronLeft size={28} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); goToNextStory(); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-white bg-black/30 p-2 rounded-full hidden md:block">
            <ChevronRight size={28} />
        </button>
    </div>
  );
};

export default StoryViewer;