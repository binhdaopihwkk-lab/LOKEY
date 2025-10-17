import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Post, Comment } from '../types';
import { MOCK_POSTS } from '../constants';
import { useAuth } from './AuthContext';

interface PostContextType {
  posts: Post[];
  addPost: (post: Post) => void;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  addComment: (postId: string, commentText: string) => void;
  deletePosts: (postIds: string[]) => void;
}

const PostContext = createContext<PostContextType | undefined>(undefined);

const POSTS_STORAGE_KEY = 'posts';

export const PostProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      const storedPosts = localStorage.getItem(POSTS_STORAGE_KEY);
      if (storedPosts) {
        return JSON.parse(storedPosts);
      }
    } catch (error) {
      console.error("Failed to load posts from localStorage", error);
    }
    return MOCK_POSTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
    } catch (error) {
      console.error("Failed to save posts to localStorage", error);
    }
  }, [posts]);

  const addPost = (post: Post) => {
    setPosts(prevPosts => [post, ...prevPosts]);
  };

  const toggleLike = (postId: string) => {
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p
    ));
  };

  const toggleSave = (postId: string) => {
    setPosts(posts.map(p =>
      p.id === postId ? { ...p, isSaved: !p.isSaved } : p
    ));
  };

  const addComment = (postId: string, commentText: string) => {
    if (!user) return; // Should not happen if user can comment

    const newComment: Comment = {
      id: `c${Date.now()}`,
      user: user,
      text: commentText,
      timestamp: 'Just now',
    };

    setPosts(posts.map(p =>
      p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p
    ));
  };
  
  const deletePosts = (postIds: string[]) => {
    setPosts(prevPosts => prevPosts.filter(p => !postIds.includes(p.id)));
  };

  return (
    <PostContext.Provider value={{ posts, addPost, toggleLike, toggleSave, addComment, deletePosts }}>
      {children}
    </PostContext.Provider>
  );
};

export const usePosts = (): PostContextType => {
  const context = useContext(PostContext);
  if (context === undefined) {
    throw new Error('usePosts must be used within a PostProvider');
  }
  return context;
};