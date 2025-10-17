import React, { useState, useEffect, useCallback } from 'react';
import PostCard from '../components/posts/PostCard';
import StoryCarousel from '../components/home/StoryCarousel';
import { MOCK_STORIES } from '../constants';
import { Post, Story } from '../types';
import StoryViewer from '../components/story/StoryViewer';
import CommentModal from '../components/posts/CommentModal';
import { usePosts } from '../context/PostContext';
import CreatePost from '../components/posts/CreatePost';
import Spinner from '../components/ui/Spinner';
import { useLocalization } from '../context/LocalizationContext';

const POSTS_PER_PAGE = 5;

// Throttle utility function to limit how often a function can be called.
const throttle = <T extends (...args: any[]) => void>(func: T, limit: number) => {
  let inThrottle: boolean;
  return function(this: ThisParameterType<T>, ...args: Parameters<T>) {
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

const HomePage: React.FC = () => {
  const { posts: allPosts } = usePosts();
  const { t } = useLocalization();
  const [displayedPosts, setDisplayedPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [viewingStory, setViewingStory] = useState<Story | null>(null);
  const [commentingPost, setCommentingPost] = useState<Post | null>(null);

  // Memoized function to load more posts
  const loadPosts = useCallback(() => {
    setIsLoading(true);
    // Simulate network delay for fetching posts
    setTimeout(() => {
        const nextPosts = allPosts.slice(displayedPosts.length, displayedPosts.length + POSTS_PER_PAGE);
        
        if (nextPosts.length > 0) {
            setDisplayedPosts(prevPosts => [...prevPosts, ...nextPosts]);
        } else {
            setHasMore(false);
        }
        setIsLoading(false);
    }, 1000);
  }, [allPosts, displayedPosts.length]);

  // Effect for initial post load and updates
  useEffect(() => {
    // This effect runs when `allPosts` from context changes (e.g., on initial load or after a new post is added)
    // We reset the feed with the first page of the potentially updated `allPosts`
    const initialPosts = allPosts.slice(0, POSTS_PER_PAGE);
    setDisplayedPosts(initialPosts);
    setHasMore(allPosts.length > POSTS_PER_PAGE);
  }, [allPosts]);

  // Effect to handle scroll events for infinite loading
  useEffect(() => {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;

    const handleScroll = () => {
      // Check if user has scrolled near the bottom, and if we should fetch more data
      const isNearBottom = mainContent.scrollTop + mainContent.clientHeight >= mainContent.scrollHeight - 500;
      
      if (isNearBottom && !isLoading && hasMore) {
        loadPosts();
      }
    };
    
    // Throttle the scroll handler to improve performance
    const throttledScrollHandler = throttle(handleScroll, 300);

    mainContent.addEventListener('scroll', throttledScrollHandler);
    return () => mainContent.removeEventListener('scroll', throttledScrollHandler);
  }, [isLoading, hasMore, loadPosts]);

  return (
    <>
      <div className="w-full">
        <StoryCarousel stories={MOCK_STORIES} onStoryClick={setViewingStory}/>
        
        <div className="sm:py-6">
          <div className="px-4 sm:px-0 mb-4 sm:mb-6">
            <CreatePost />
          </div>
          <div className="space-y-4 sm:space-y-6">
            {displayedPosts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                onCommentClick={setCommentingPost}
              />
            ))}
          </div>

          {/* Loading Spinner and End of Feed message */}
          <div className="py-8 text-center">
            {isLoading && <Spinner />}
            {!isLoading && !hasMore && (
              <p className="text-gray-500 dark:text-slate-400">{t('home.endOfFeed')}</p>
            )}
          </div>
        </div>
      </div>

      {viewingStory && (
        <StoryViewer 
          stories={MOCK_STORIES} 
          initialStoryId={viewingStory.id} 
          onClose={() => setViewingStory(null)} 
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

export default HomePage;