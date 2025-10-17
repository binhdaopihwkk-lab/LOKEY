import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocalization } from '../../context/LocalizationContext';
import { MOCK_USERS } from '../constants';
import { X, Heart, Send } from 'lucide-react';

interface Heart {
  id: number;
  x: number;
}

const mockComments = [
  "Wow, this is amazing! 🔥", "Hello from Brazil! 🇧🇷", "Love your content!", "What song is this?",
  "This is so cool!", "Can you give a shoutout to me?", "Keep it up! 👍", "Best live stream ever!"
];

const LiveStreamPage: React.FC = () => {
    const { username } = useParams<{ username: string }>();
    const navigate = useNavigate();
    const { t } = useLocalization();
    const streamer = MOCK_USERS.find(u => u.username === username);
    const videoRef = useRef<HTMLVideoElement>(null);
    
    const [comments, setComments] = useState<{ id: number; user: string; text: string }[]>([]);
    const [hearts, setHearts] = useState<Heart[]>([]);

    useEffect(() => {
        // Autoplay video when component mounts
        videoRef.current?.play().catch(e => console.error("Autoplay was prevented:", e));
        
        // Simulate incoming comments
        const commentInterval = setInterval(() => {
            const randomUser = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)].username;
            const randomComment = mockComments[Math.floor(Math.random() * mockComments.length)];
            setComments(prev => [...prev, { id: Date.now(), user: randomUser, text: randomComment }].slice(-10));
        }, 2500);

        return () => clearInterval(commentInterval);
    }, []);
    
    const handleLike = (e: React.MouseEvent<HTMLDivElement>) => {
        const x = (e.clientX / window.innerWidth) * 100; // Position as percentage
        setHearts(prev => [...prev, { id: Date.now(), x }]);
    };
    
    const handleHeartAnimationEnd = (id: number) => {
        setHearts(prev => prev.filter(h => h.id !== id));
    };

    if (!streamer) {
        return (
            <div className="w-full h-screen bg-black flex items-center justify-center text-white">
                <p>Stream not found.</p>
                <button onClick={() => navigate('/')} className="ml-4 underline">Go Home</button>
            </div>
        );
    }
    
    return (
        <div className="h-screen w-screen bg-black text-white" onClick={handleLike}>
            <video
                ref={videoRef}
                src="http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4"
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/50" />
            
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
                <div className="flex items-center space-x-3">
                    <img src={streamer.avatar} alt={streamer.username} className="w-10 h-10 rounded-full object-cover ring-2 ring-pink-500" />
                    <div>
                        <p className="font-bold">{streamer.username}</p>
                        <p className="text-sm text-gray-300">{MOCK_USERS.length} viewers</p>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <div className="px-3 py-1 bg-pink-600 rounded-md text-sm font-bold tracking-wider">{t('live.badge')}</div>
                    <button onClick={(e) => { e.stopPropagation(); navigate(-1); }} className="p-2 bg-black/40 rounded-full">
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Hearts Container */}
            <div className="absolute bottom-20 right-4 h-1/2 w-16 overflow-hidden pointer-events-none">
                {hearts.map(heart => (
                    <div 
                        key={heart.id} 
                        className="absolute bottom-0 animate-float-heart"
                        style={{ left: `${heart.x}%` }}
                        onAnimationEnd={() => handleHeartAnimationEnd(heart.id)}
                    >
                        <Heart className="text-red-500 fill-current" size={24 + Math.random() * 16} />
                    </div>
                ))}
            </div>

            {/* Footer with Comments */}
            <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
                <div className="max-h-48 overflow-y-hidden mask-image-linear">
                     {comments.map(comment => (
                        <div key={comment.id} className="p-2 rounded-lg animate-scroll-comment">
                            <span className="font-bold text-gray-300">{comment.user}: </span>
                            <span>{comment.text}</span>
                        </div>
                    ))}
                </div>
                <div className="flex items-center space-x-2 mt-4">
                     <input
                        type="text"
                        placeholder={t('live.commentPlaceholder')}
                        className="flex-1 bg-black/50 rounded-full px-4 py-2 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                        onClick={(e) => e.stopPropagation()}
                    />
                    <button className="p-2 bg-black/50 rounded-full" onClick={(e) => e.stopPropagation()}>
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LiveStreamPage;
