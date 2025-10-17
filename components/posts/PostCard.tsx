import React from 'react';
import { Link } from 'react-router-dom';
import { Post } from '../../types';
import { Heart, MessageCircle, Share, MapPin, MoreHorizontal, Star, Building2 } from 'lucide-react';
import VideoPlayer from './VideoPlayer';
import { usePosts } from '../../context/PostContext';
import { useLocalization } from '../../context/LocalizationContext';

interface PostCardProps {
  post: Post;
  onCommentClick: (post: Post) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onCommentClick }) => {
  const { toggleLike, toggleSave } = usePosts();
  const { t } = useLocalization();

  const handleLike = () => toggleLike(post.id);
  const handleSave = () => toggleSave(post.id);
  const handleComment = () => onCommentClick(post);

  const handleShare = async () => {
    const shareData = {
      title: t('postCard.shareTitle', { name: post.user.fullName }),
      text: post.caption,
      url: window.location.href, 
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      alert('Native sharing is not supported on this device. You can copy the link from the address bar.');
    }
  };

  const UserBadge = () => {
    if (post.user.isVerified) {
      return (
        <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-lokey-500 to-accent-500 rounded-full p-1 border-2 border-white dark:border-slate-800">
          <Star className="w-3 h-3 text-white fill-current" />
        </div>
      );
    }
    if (post.user.isBusiness) {
      return (
         <div className="absolute -bottom-1 -left-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full p-1 border-2 border-white dark:border-slate-800">
          <Building2 className="w-3 h-3 text-white" />
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl sm:rounded-3xl shadow-lg dark:shadow-none border-b sm:border border-white/20 dark:border-slate-700/50 overflow-hidden card-hover">
      {/* Card Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <Link to={`/profile/${post.user.username}`} className="relative">
            <img src={post.user.avatar} alt={post.user.username} className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl object-cover ring-2 ring-lokey-100 dark:ring-lokey-500/30" />
            <UserBadge />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <Link to={`/profile/${post.user.username}`}>
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 font-brand hover:underline text-sm sm:text-base">{post.user.fullName}</h3>
              </Link>
               <span className="text-gray-500 dark:text-slate-400 text-sm hidden sm:inline">@{post.user.username}</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-slate-400">
                {post.location && <MapPin className="w-3 h-3 text-lokey-500" />}
                <span className="font-medium">{post.location}</span>
                <span>•</span>
                <span>{post.timestamp}</span>
            </div>
          </div>
        </div>
        <button className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200">
          <MoreHorizontal className="w-5 h-5 text-gray-500 dark:text-slate-400" />
        </button>
      </div>

      {/* Caption & Hashtags */}
       <div className="px-4 pb-3">
        <p className="text-gray-800 dark:text-slate-200 leading-relaxed text-sm">
          {post.caption}
        </p>
        {post.hashtags && post.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {post.hashtags.map(tag => (
              <span key={tag} className="text-lokey-600 dark:text-lokey-500 text-sm font-medium bg-lokey-50 dark:bg-lokey-500/10 px-3 py-1 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Media Content */}
      <div className="relative sm:mx-4 sm:mb-4 sm:rounded-2xl overflow-hidden">
        {post.type === 'image' && post.contentUrl && (
          <img src={post.contentUrl} alt="Post content" className="w-full h-auto max-h-[75vh] object-cover" />
        )}
        {post.type === 'video' && post.contentUrl && (
          <div className="h-auto max-h-[75vh]">
            <VideoPlayer src={post.contentUrl} />
          </div>
        )}
        {post.locationDetails && (
            <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-black/50 backdrop-blur-sm rounded-xl p-3 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="font-semibold font-brand text-sm sm:text-base">{post.locationDetails.name}</h4>
                            <p className="text-xs text-gray-200">{post.locationDetails.address}</p>
                        </div>
                        <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current"/>
                            <span className="text-sm font-medium">{post.locationDetails.rating}</span>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* Action Buttons */}
       <div className="px-2 sm:px-4 pb-2">
          <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1">
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-2xl transition-all duration-300 group ${post.isLiked ? 'text-red-500 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 scale-105' : 'text-gray-600 dark:text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'}`}
                >
                  <Heart className={`w-5 h-5 transition-all duration-300 ${post.isLiked ? 'fill-current' : ''}`} />
                  <span className="text-sm font-medium">{post.likes}</span>
                </button>
                <button onClick={handleComment} className="flex items-center space-x-2 px-3 py-2 rounded-2xl transition-all duration-300 text-gray-600 dark:text-slate-300 hover:text-lokey-600 hover:bg-lokey-50 dark:hover:bg-lokey-500/10 group">
                  <MessageCircle className="w-5 h-5" />
                   <span className="text-sm font-medium">{post.comments.length}</span>
                </button>
                <button onClick={handleShare} className="flex items-center space-x-2 px-3 py-2 rounded-2xl text-gray-600 dark:text-slate-300 hover:text-accent-600 hover:bg-accent-50 dark:hover:bg-accent-500/10 transition-all duration-300 group">
                  <Share className="w-5 h-5" />
                  <span className="text-sm font-medium hidden sm:inline">{t('postCard.share')}</span>
                </button>
              </div>
              <button
                onClick={handleSave}
                className="p-3 rounded-2xl transition-all duration-300 group hover:bg-yellow-50 dark:hover:bg-yellow-500/10"
              >
                <Star className={`w-5 h-5 text-gray-500 dark:text-slate-400 group-hover:text-yellow-500 transition-all duration-300 ${post.isSaved ? 'text-yellow-500 fill-current' : ''}`} />
              </button>
          </div>
        </div>
    </div>
  );
};

export default PostCard;