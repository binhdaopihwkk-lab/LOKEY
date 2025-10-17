import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Send, Music, Volume2, VolumeX, Play } from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import { Post } from '../types';
import { usePosts } from '../context/PostContext';
import { useLocalization } from '../context/LocalizationContext';
import CommentModal from '../components/posts/CommentModal';

interface ReelCardProps {
  post: Post;
  isVisible: boolean;
  onLike: (postId: string) => void;
  onCommentClick: (post: Post) => void;
}

const ReelCard: React.FC<ReelCardProps> = ({ post, isVisible, onLike, onCommentClick }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isMuted, setIsMuted] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const { t } = useLocalization();

    const textShadow = '[text-shadow:_0_1px_4px_rgb(0_0_0/_0.6)]';

    const handleShare = async (e: React.MouseEvent) => {
        e.stopPropagation();
        const shareData = {
          title: t('postCard.shareTitle', { name: post.user.fullName }),
          text: post.caption,
          url: window.location.href, 
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                alert("Sharing is not supported on this device.");
            }
        } catch (error) {
            console.error('Error sharing:', error);
        }
    };

    // Autoplay logic based on visibility
    useEffect(() => {
        const videoElement = videoRef.current;
        if (videoElement) {
            if (isVisible) {
                videoElement.play().catch(error => {
                    if (error.name === "NotAllowedError") {
                        videoElement.muted = true;
                        setIsMuted(true);
                        videoElement.play();
                    }
                });
            } else {
                videoElement.pause();
                videoElement.currentTime = 0; // Reset video to the beginning
            }
        }
    }, [isVisible]);

    const togglePlayPause = () => {
        const videoElement = videoRef.current;
        if (videoElement) {
            if (videoElement.paused) {
                videoElement.play();
            } else {
                videoElement.pause();
            }
        }
    };
    
    const toggleMute = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent toggling play/pause
        const videoElement = videoRef.current;
        if (videoElement) {
            const newMutedState = !videoElement.muted;
            videoElement.muted = newMutedState;
            setIsMuted(newMutedState);
        }
    };
    
    return (
        <div className="h-full w-full relative snap-start flex-shrink-0 cursor-pointer" onClick={togglePlayPause}>
            <video
                ref={videoRef}
                src={post.contentUrl}
                loop
                muted
                className="w-full h-full object-cover"
                playsInline
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
            />

            <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 pointer-events-none ${!isPlaying ? 'opacity-100' : 'opacity-0'}`}>
                <div className="bg-black/50 rounded-full p-6 backdrop-blur-sm">
                    <Play size={48} className="text-white fill-current ml-2" />
                </div>
            </div>
            
            <div className="absolute top-4 right-4 text-white bg-black/40 rounded-full z-20">
                <button onClick={toggleMute} className="p-3 transition-transform active:scale-90">
                    {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                </button>
            </div>

            {/* Video Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 pb-20 md:pb-4 bg-gradient-to-t from-black/60 to-transparent pointer-events-auto">
                <Link to={`/profile/${post.user.username}`} onClick={(e) => e.stopPropagation()} className="flex items-center mb-2 group w-fit">
                    <Avatar src={post.user.avatar} alt={post.user.username} size="md" />
                    <p className={`ml-3 font-bold text-white group-hover:underline ${textShadow}`}>@{post.user.username}</p>
                </Link>
                <p className={`text-white text-sm mb-2 line-clamp-2 ${textShadow}`}>{post.caption}</p>
                <div className={`flex items-center text-white text-sm ${textShadow}`}>
                    <Music size={16} className="mr-2" /> {t('reels.originalAudio')}
                </div>
            </div>

            {/* Action Buttons with Animations */}
            <div className={`absolute right-2 bottom-24 flex flex-col items-center space-y-6 text-white ${textShadow}`}>
                <button 
                    className="flex flex-col items-center transform transition-transform duration-200 ease-out active:scale-125"
                    onClick={(e) => { e.stopPropagation(); onLike(post.id); }}
                >
                    <Heart size={32} className={`transition-all duration-300 ${post.isLiked ? 'text-red-500 fill-current' : ''}`} />
                    <span className="text-sm mt-1 font-semibold">{post.likes}</span>
                </button>
                <button 
                    className="flex flex-col items-center transform transition-transform duration-200 ease-out active:scale-125"
                    onClick={(e) => { e.stopPropagation(); onCommentClick(post); }}
                >
                    <MessageCircle size={32} />
                    <span className="text-sm mt-1 font-semibold">{post.comments.length}</span>
                </button>
                <button 
                    onClick={handleShare}
                    className="transform transition-transform duration-200 ease-out active:scale-125"
                >
                    <Send size={32} />
                </button>
            </div>
        </div>
    );
};


const ReelsPage: React.FC = () => {
    const { posts, toggleLike } = usePosts();
    const videoPosts = posts.filter(p => p.type === 'video');
    const [visibleReelId, setVisibleReelId] = useState<string | null>(videoPosts[0]?.id || null);
    const [commentingPost, setCommentingPost] = useState<Post | null>(null);
    
    const observer = useRef<IntersectionObserver | null>(null);
    const reelRefs = useRef<Map<string, HTMLDivElement>>(new Map());

    const setRef = useCallback((node: HTMLDivElement | null, postId: string) => {
        if (node) {
            reelRefs.current.set(postId, node);
        } else {
            reelRefs.current.delete(postId);
        }
    }, []);

    useEffect(() => {
        const handleIntersection = (entries: IntersectionObserverEntry[]) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setVisibleReelId(entry.target.getAttribute('data-post-id'));
                }
            });
        };
        
        const observerInstance = new IntersectionObserver(handleIntersection, {
            threshold: 0.6 // At least 60% of the video should be visible to trigger
        });
        observer.current = observerInstance;

        const currentRefs = reelRefs.current;
        currentRefs.forEach(ref => {
            if (ref) observerInstance.observe(ref);
        });

        return () => {
            observerInstance.disconnect();
        };
    }, [videoPosts]); // Rerun effect if video posts change

    return (
        <>
            <div className="h-full w-full max-w-md mx-auto bg-black md:rounded-lg overflow-hidden">
                <div className="h-full w-full overflow-y-auto snap-y snap-mandatory scroll-smooth">
                    {videoPosts.map(post => (
                        <div 
                            key={post.id} 
                            ref={(node) => setRef(node, post.id)} 
                            data-post-id={post.id} 
                            className="h-full w-full flex-shrink-0"
                        >
                            <ReelCard
                                post={post}
                                isVisible={visibleReelId === post.id}
                                onLike={toggleLike}
                                onCommentClick={setCommentingPost}
                            />
                        </div>
                    ))}
                </div>
            </div>
            {commentingPost && (
                <CommentModal
                  post={commentingPost}
                  onClose={() => setCommentingPost(null)}
                />
            )}
        </>
    );
};

export default ReelsPage;