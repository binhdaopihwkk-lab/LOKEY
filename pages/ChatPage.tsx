import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_CONVERSATIONS } from '../constants';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Phone, Video, MoreHorizontal, Paperclip, Image as ImageIcon, Smile, Send, CheckCheck, Star, Sparkles } from 'lucide-react';
import { useLocalization } from '../context/LocalizationContext';
import { Message } from '../types';
import Spinner from '../components/ui/Spinner';
import { generateChatReply } from '../services/geminiService';
import VideoCallModal from '../components/call/VideoCallModal';

const ChatPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { t } = useLocalization();
    const { user: currentUser } = useAuth();
    
    const [conversation, setConversation] = useState(() => MOCK_CONVERSATIONS.find(c => c.id === id));
    const [newMessage, setNewMessage] = useState('');
    const [isGeneratingReply, setIsGeneratingReply] = useState(false);
    const [suggestedReply, setSuggestedReply] = useState<string | null>(null);
    const [isCalling, setIsCalling] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation?.messages]);

    if (!conversation || !currentUser) {
        return <div className="text-center p-8">Conversation not found.</div>;
    }
    
    const otherParticipant = conversation.participants.find(p => p.id !== currentUser.id);
    if (!otherParticipant) {
        return <div className="text-center p-8">Participant not found.</div>;
    }
    
    const handleSendMessage = () => {
        if (newMessage.trim() === '') return;
        
        const message: Message = {
            id: `m${Date.now()}`,
            sender: currentUser,
            text: newMessage,
            timestamp: 'now',
        };

        const updatedConversation = {
            ...conversation,
            messages: [...conversation.messages, message],
            lastMessage: newMessage,
        };
        
        setConversation(updatedConversation);
        setNewMessage('');
        setSuggestedReply(null);
    };

    const handleGenerateReply = async () => {
        setIsGeneratingReply(true);
        setSuggestedReply(null);
        const history = conversation.messages
            .map(m => `${m.sender.fullName}: ${m.text}`)
            .join('\n');
        
        const reply = await generateChatReply(history);
        setSuggestedReply(reply);
        setIsGeneratingReply(false);
    };

    return (
        <>
            <main className="min-h-full h-full flex flex-col bg-gradient-to-br from-gray-50 via-white to-lokey-50/30 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900/50">
                {/* Header */}
                <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-b border-white/20 dark:border-slate-700/50 p-4 md:p-6 sticky top-0 z-10">
                    <div className="max-w-4xl mx-auto flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200">
                                <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-slate-300" />
                            </button>
                            <img src={otherParticipant.avatar} alt={otherParticipant.fullName} className="w-12 h-12 rounded-2xl object-cover" />
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-slate-100 font-brand text-lg">{otherParticipant.fullName}</h3>
                                {conversation.isActive && <p className="text-sm text-green-600 dark:text-green-400">{t('chat.activeNow')}</p>}
                            </div>
                        </div>
                        <div className="flex items-center space-x-1 md:space-x-2">
                            <button className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200"><Phone className="w-5 h-5 text-gray-600 dark:text-slate-300" /></button>
                            <button onClick={() => setIsCalling(true)} className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200"><Video className="w-5 h-5 text-gray-600 dark:text-slate-300" /></button>
                            <button className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200"><MoreHorizontal className="w-5 h-5 text-gray-600 dark:text-slate-300" /></button>
                        </div>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6">
                    <div className="max-w-4xl mx-auto space-y-6">
                        {conversation.messages.map(message => {
                            const isMe = message.sender.id === currentUser.id;
                            return (
                                <div key={message.id} className={`flex items-end gap-3 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                    {!isMe && <img src={message.sender.avatar} alt={message.sender.fullName} className="w-8 h-8 md:w-10 md:h-10 rounded-2xl object-cover self-start"/>}
                                    <div className={`max-w-md ${isMe ? 'order-1' : 'order-2'}`}>
                                        <div className={`p-3 md:p-4 rounded-2xl border ${isMe ? 'bg-gradient-to-r from-lokey-500 to-accent-500 text-white rounded-br-lg border-transparent' : 'bg-white/80 dark:bg-slate-700/50 backdrop-blur-xl text-gray-900 dark:text-slate-100 border-white/20 dark:border-slate-600/50 rounded-bl-lg'}`}>
                                            <p className="leading-relaxed">{message.text}</p>
                                        </div>
                                        <div className={`flex items-center space-x-2 mt-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                            <span className="text-xs text-gray-500 dark:text-slate-400">{message.timestamp}</span>
                                            {isMe && <CheckCheck className="w-4 h-4 text-lokey-500" />}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Input Footer */}
                <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-t border-white/20 dark:border-slate-700/50 p-4 md:p-6 sticky bottom-0">
                    <div className="max-w-4xl mx-auto">
                        {(isGeneratingReply || suggestedReply) && (
                            <div className="mb-3 flex items-center space-x-2">
                                 <div className="flex items-center space-x-2 text-sm font-semibold text-lokey-600 dark:text-lokey-400">
                                    <Sparkles size={16} /> <span>{t('chat.aiSuggestion')}</span>
                                 </div>
                                {isGeneratingReply ? (
                                     <div className="flex items-center space-x-2 text-sm text-gray-500"><Spinner size="sm" /> <span>{t('chat.generatingReply')}</span></div>
                                ) : (
                                    <button onClick={() => setNewMessage(suggestedReply || '')} className="px-3 py-1 bg-lokey-100 text-lokey-700 dark:bg-lokey-500/20 dark:text-lokey-300 rounded-full text-sm hover:bg-lokey-200 transition-colors">
                                        "{suggestedReply}"
                                    </button>
                                )}
                            </div>
                        )}
                        <div className="flex items-center space-x-2 md:space-x-4">
                            <button className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200"><Paperclip className="w-5 h-5 text-gray-600 dark:text-slate-300" /></button>
                            <button className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200"><ImageIcon className="w-5 h-5 text-gray-600 dark:text-slate-300" /></button>
                            <div className="flex-1 relative">
                                 <input
                                    type="text"
                                    placeholder={t('chat.typeMessagePlaceholder')}
                                    className="w-full pl-6 pr-12 py-4 bg-gray-100/50 dark:bg-slate-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-lokey-500/50 transition-all duration-300"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                />
                                <button className="absolute right-3 top-1/2 transform -translate-y-1/2 p-2 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-full transition-colors duration-200"><Smile className="w-5 h-5 text-gray-600 dark:text-slate-300" /></button>
                            </div>
                             <button onClick={handleGenerateReply} className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200" title={t('chat.aiSuggestion')}>
                               <Sparkles className="w-5 h-5 text-lokey-500" />
                            </button>
                            <button 
                                onClick={handleSendMessage}
                                disabled={!newMessage.trim()}
                                className="p-4 bg-gradient-to-r from-lokey-500 to-accent-500 text-white rounded-2xl hover:from-lokey-600 hover:to-accent-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
                            >
                                <Send className="w-5 h-5"/>
                            </button>
                        </div>
                    </div>
                </div>
            </main>
            {isCalling && (
                <VideoCallModal 
                    userToCall={otherParticipant} 
                    onClose={() => setIsCalling(false)} 
                />
            )}
        </>
    );
};

export default ChatPage;