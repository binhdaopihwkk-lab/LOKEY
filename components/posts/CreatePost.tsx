import React, { useState, useRef } from 'react';
import { Post } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { generatePostCaption } from '../../services/geminiService';
import { Sparkles, Image as ImageIcon, Send, X } from 'lucide-react';
import Spinner from '../ui/Spinner';
import { usePosts } from '../../context/PostContext';
import { useLocalization } from '../../context/LocalizationContext';

const CreatePost: React.FC = () => {
  const { user } = useAuth();
  const { addPost } = usePosts();
  const { t } = useLocalization();
  const [caption, setCaption] = useState('');
  const [keywords, setKeywords] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAiInput, setShowAiInput] = useState(false);
  
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMediaFile(file);
      const previewUrl = URL.createObjectURL(file);
      setMediaPreview(previewUrl);
      setMediaType(file.type.startsWith('video') ? 'video' : 'image');
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };
  
  const removeMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleGenerateCaption = async () => {
    if (!keywords) return;
    setIsGenerating(true);
    try {
      const result = await generatePostCaption(keywords);
      setCaption(`${result.caption} ${result.hashtags.map(h => `#${h}`).join(' ')}`);
      setShowAiInput(false);
    } catch (error) {
      console.error("Failed to generate caption", error);
      setCaption("Sorry, I couldn't generate a caption right now.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!caption.trim() && !mediaFile) || !user) return;

    const hashtags = caption.match(/#\w+/g)?.map(h => h.substring(1)) || [];
    
    let postType: 'image' | 'video' | 'text' = 'text';
    if(mediaType) {
        postType = mediaType;
    }

    const newPost: Post = {
      id: `p${Date.now()}`,
      user: user,
      type: postType,
      contentUrl: mediaPreview || undefined,
      caption: caption.replace(/#\w+/g, '').trim(),
      hashtags: hashtags,
      likes: 0,
      comments: [],
      timestamp: 'Just now',
      isLiked: false,
      isSaved: false,
    };

    addPost(newPost);
    setCaption('');
    setKeywords('');
    setShowAiInput(false);
    removeMedia();
  };

  if (!user) return null;

  return (
    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl md:rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 p-4 card-hover">
      <form onSubmit={handleSubmit}>
        <div className="flex items-start space-x-3">
          <img src={user.avatar} alt={user.username} className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover" />
          <div className="flex-1">
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={t('createPost.placeholder', { name: user.fullName })}
              className="w-full p-2 border-none focus:ring-0 rounded-lg bg-gray-50 dark:bg-slate-700 text-sm placeholder-gray-500 dark:placeholder-gray-400 text-gray-800 dark:text-slate-100 resize-none"
              rows={3}
            />
            {mediaPreview && (
                <div className="mt-4 relative">
                    {mediaType === 'image' ? (
                        <img src={mediaPreview} alt="Preview" className="rounded-lg max-h-80 w-full object-contain bg-gray-100 dark:bg-slate-700" />
                    ) : (
                        <video src={mediaPreview} controls className="rounded-lg max-h-80 w-full" />
                    )}
                    <button
                        type="button"
                        onClick={removeMedia}
                        className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors"
                        aria-label="Remove media"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}
            <div className="mt-2 text-right">
                {showAiInput ? (
                    <div className="mt-2 p-2 bg-gray-50 dark:bg-slate-700 rounded-lg border dark:border-slate-600">
                        <div className="flex items-center space-x-2">
                            <Sparkles className="w-5 h-5 text-lokey-500" />
                            <input 
                                type="text"
                                value={keywords}
                                onChange={(e) => setKeywords(e.target.value)}
                                placeholder={t('createPost.aiKeywordsPlaceholder')}
                                className="flex-1 bg-transparent text-xs focus:outline-none text-gray-800 dark:text-slate-200"
                                disabled={isGenerating}
                            />
                            <button 
                                type="button"
                                onClick={handleGenerateCaption}
                                disabled={isGenerating || !keywords}
                                className="text-xs font-semibold text-lokey-600 hover:text-lokey-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isGenerating ? <Spinner size="sm" /> : t('createPost.generate')}
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setShowAiInput(true)}
                        className="ai-button text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-2"
                    >
                        <Sparkles size={14}/>
                        <span>{t('createPost.generateWithAI')}</span>
                    </button>
                )}
            </div>
          </div>
        </div>
        <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*,video/*"
            className="hidden"
        />
        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200/50 dark:border-slate-700/50">
          <div className="flex items-center space-x-2 text-gray-500">
             <button type="button" onClick={triggerFileInput} className="flex items-center space-x-2 p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                <ImageIcon className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-gray-600 dark:text-slate-300">{t('createPost.photoVideo')}</span>
             </button>
          </div>
          <button
            type="submit"
            disabled={!caption.trim() && !mediaFile}
            className="flex items-center space-x-2 bg-accent hover:bg-accent-hover text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            <Send size={16} />
            <span>{t('createPost.post')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePost;