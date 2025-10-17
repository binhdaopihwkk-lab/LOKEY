import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_CONVERSATIONS } from '../constants';
import { Conversation } from '../types';
import { ArrowLeft, Plus, Search, Star, Users, Send } from 'lucide-react';
import { useLocalization } from '../context/LocalizationContext';

const ConversationCard: React.FC<{ conversation: Conversation }> = ({ conversation }) => {
    const navigate = useNavigate();
    const handleNavigation = () => {
        navigate(`/messages/${conversation.id}`);
    };

    return (
        <button onClick={handleNavigation} className="w-full p-6 hover:bg-gray-50/50 dark:hover:bg-slate-700/50 transition-colors duration-200 flex items-center space-x-4 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
            <div className="relative">
                <img src={conversation.avatar} alt={conversation.title} className="w-14 h-14 rounded-2xl object-cover" />
                {conversation.unreadCount && conversation.unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 bg-accent rounded-full w-6 h-6 flex items-center justify-center border-2 border-white dark:border-slate-800">
                        <span className="text-xs text-white font-medium">{conversation.unreadCount}</span>
                    </div>
                )}
                {conversation.isGroup && (
                    <div className="absolute -bottom-1 -right-1 bg-lokey-500 rounded-full p-1 border-2 border-white dark:border-slate-800">
                        <Users className="w-3 h-3 text-white" />
                    </div>
                )}
            </div>
            <div className="flex-1 text-left overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-gray-900 dark:text-slate-100 font-brand text-lg truncate">{conversation.title}</p>
                    <span className="text-sm text-gray-500 dark:text-slate-400 flex-shrink-0 ml-2">{conversation.timestamp}</span>
                </div>
                <div className="flex items-center justify-between">
                    <p className={`text-sm truncate max-w-sm ${conversation.unreadCount ? 'text-gray-900 dark:text-slate-100 font-medium' : 'text-gray-600 dark:text-slate-400'}`}>{conversation.lastMessage}</p>
                    {conversation.isStarred && (
                        <Star className="w-4 h-4 text-yellow-500 fill-current ml-2 flex-shrink-0" />
                    )}
                </div>
            </div>
        </button>
    );
};

const MessagesPage: React.FC = () => {
  const { t } = useLocalization();
  const navigate = useNavigate();
  const [conversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredConversations = conversations.filter(c => 
      c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-full h-full bg-gradient-to-br from-gray-50 via-white to-lokey-50/30 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900/50 overflow-y-auto">
        {/* Header */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-b border-white/20 dark:border-slate-700/50 p-6 sticky top-0 z-10">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200">
                        <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-slate-300" />
                    </button>
                    <div className="flex items-center space-x-3">
                         <div className="w-8 h-8 bg-gradient-to-br from-lokey-500 to-accent-500 rounded-xl flex items-center justify-center">
                            <Send className="w-4 h-4 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('messages.title')}</h1>
                    </div>
                </div>
                <button className="btn-primary flex items-center space-x-2">
                    <Plus className="w-5 h-5"/>
                    <span>{t('messages.newMessage')}</span>
                </button>
            </div>
        </div>
        
        <div className="max-w-4xl mx-auto p-6">
            {/* Search */}
            <div className="mb-6">
                 <div className="relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder={t('messages.searchPlaceholder')}
                        className="w-full pl-12 pr-4 py-4 input-modern"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
            
            {/* Conversation List */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 overflow-hidden">
                {filteredConversations.map(conv => (
                    <ConversationCard key={conv.id} conversation={conv} />
                ))}
            </div>
        </div>
    </main>
  );
};

export default MessagesPage;