import React, { useState } from 'react';
import { Post } from '../../types';
import { X, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePosts } from '../../context/PostContext';
import { useLocalization } from '../../context/LocalizationContext';

interface CommentModalProps {
  post: Post;
  onClose: () => void;
}

const CommentModal: React.FC<CommentModalProps> = ({ post, onClose }) => {
  const { user } = useAuth();
  const { addComment } = usePosts();
  const { t } = useLocalization();
  const [newComment, setNewComment] = useState('');

  const handleAddComment = () => {
    if (newComment.trim()) {
      addComment(post.id, newComment);
      setNewComment('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700">
          <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">{t('comments.title')}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full">
            <X className="w-5 h-5 text-gray-600 dark:text-slate-300" />
          </button>
        </div>

        {/* Comment List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Post Caption */}
          <div className="flex items-start space-x-3">
            <img src={post.user.avatar} alt={post.user.username} className="w-10 h-10 rounded-full object-cover" />
            <div>
              <p className="text-sm">
                <span className="font-semibold text-gray-900 dark:text-slate-100 mr-1">@{post.user.username}</span>
                <span className="text-gray-800 dark:text-slate-200">{post.caption}</span>
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{post.timestamp}</p>
            </div>
          </div>
          <hr className="my-4 border-gray-100 dark:border-slate-700" />
          
          {/* Comments */}
          {post.comments.map(comment => (
            <div key={comment.id} className="flex items-start space-x-3">
              <img src={comment.user.avatar} alt={comment.user.username} className="w-10 h-10 rounded-full object-cover" />
              <div>
                <p className="text-sm">
                  <span className="font-semibold text-gray-900 dark:text-slate-100 mr-1">@{comment.user.username}</span>
                  <span className="text-gray-800 dark:text-slate-200">{comment.text}</span>
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{comment.timestamp}</p>
              </div>
            </div>
          ))}
           {post.comments.length === 0 && (
              <p className="text-center text-gray-500 dark:text-slate-400 py-8">{t('comments.noComments')}</p>
           )}
        </div>

        {/* Comment Input */}
        {user && (
          <div className="p-4 bg-gray-50 dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 mt-auto">
            <div className="flex items-center space-x-2">
              <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full object-cover" />
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={t('comments.addCommentPlaceholder')}
                className="flex-1 px-4 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-full focus:outline-none focus:ring-2 focus:ring-lokey-500 text-gray-900 dark:text-slate-100"
                onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
              />
              <button onClick={handleAddComment} className="p-2 bg-accent rounded-full text-white hover:bg-accent-hover transition-colors disabled:bg-gray-300 dark:disabled:bg-slate-600" disabled={!newComment.trim()}>
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentModal;