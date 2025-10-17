import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Search, MessageCircle, Star, Bell, Settings, User, Menu, X, Heart, UserPlus, Shield } from 'lucide-react';
import { MOCK_NOTIFICATIONS } from '../../constants';
import { useLocalization } from '../../context/LocalizationContext';

const NotificationsPanel = () => {
    const { t } = useLocalization();
    return (
        <div className="absolute top-full right-0 mt-3 w-80 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700/50 p-2 z-20">
            <div className="p-2">
                <h3 className="font-bold text-gray-800 dark:text-slate-100">{t('header.notifications')}</h3>
            </div>
            <div className="max-h-80 overflow-y-auto">
                {MOCK_NOTIFICATIONS.map(notif => (
                    <div key={notif.id} className={`flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50/50 dark:hover:bg-slate-700/50 ${!notif.isRead ? 'font-semibold' : ''}`}>
                         <div className="relative">
                            <img src={notif.user.avatar} alt={notif.user.username} className="w-10 h-10 rounded-full object-cover"/>
                            <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-lokey-500 to-accent-500 rounded-full p-1 border-2 border-white dark:border-slate-800">
                                {notif.type === 'like' && <Heart className="w-2 h-2 text-white fill-current" />}
                                {notif.type === 'comment' && <MessageCircle className="w-2 h-2 text-white fill-current" />}
                                {notif.type === 'follow' && <UserPlus className="w-2 h-2 text-white" />}
                            </div>
                        </div>
                        <div>
                            <p className="text-sm text-gray-800 dark:text-slate-200">
                                <span className="font-bold">{notif.user.username}</span>
                                {
                                    notif.type === 'like' ? ' liked your post.' :
                                    notif.type === 'comment' ? ' commented on your post.' :
                                    ' started following you.'
                                }
                            </p>
                             <p className="text-xs text-gray-500 dark:text-slate-400">{notif.timestamp}</p>
                        </div>
                    </div>
                ))}
            </div>
             <div className="p-2 text-center border-t border-gray-200/50 dark:border-slate-700 mt-1">
                <button className="text-sm font-semibold text-lokey-600 hover:underline">{t('header.viewAll')}</button>
            </div>
        </div>
    );
};


const Header: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLocalization();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const location = useLocation();
  const notificationsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isReelsPage = location.pathname === '/reels';
  const isMessagesPage = location.pathname.startsWith('/messages');
  const isHomePage = location.pathname === '/';

  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    // If not on the homepage, ensure header is visible and do not attach scroll listener.
    if (!isHomePage) {
        setIsVisible(true);
        return;
    }

    const controlHeader = () => {
      const currentScrollY = window.scrollY;
      
      // Always show header if a menu is open
      if (isMobileMenuOpen || isNotificationsOpen) {
        setIsVisible(true);
        return;
      }
      
      // Hide on scroll down, show on scroll up
      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', controlHeader, { passive: true });
    
    // Cleanup function to remove listener
    return () => {
      window.removeEventListener('scroll', controlHeader);
    };
  }, [isHomePage, isMobileMenuOpen, isNotificationsOpen]);


  if (isReelsPage || isMessagesPage) return null;
  
  const mobileNavLinks = [
      { to: '/explore', icon: Search, text: t('header.mobile.search') },
      { to: '/messages', icon: MessageCircle, text: t('header.mobile.messages') },
      { to: '/notifications', icon: Bell, text: t('header.mobile.notifications'), count: MOCK_NOTIFICATIONS.filter(n => !n.isRead).length },
      { to: '/favorites', icon: Star, text: t('header.mobile.favorites') },
      { to: '/settings', icon: Settings, text: t('header.mobile.settings') },
      { to: '/profile', icon: User, text: t('header.mobile.profile') },
  ];

  if (user?.isAdmin) {
      mobileNavLinks.unshift({ to: '/admin', icon: Shield, text: t('header.mobile.adminPanel') });
  }
  
  const unreadCount = MOCK_NOTIFICATIONS.filter(n => !n.isRead).length;

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 glass-effect shadow-lg dark:shadow-slate-900/50 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/">
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-pink">
                LOKEY
            </h1>
          </Link>
          <div className="hidden md:flex flex-1 max-w-lg mx-6">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-slate-500" />
              <input type="text" placeholder={t('header.explorePlaceholder')} className="w-full pl-12 pr-6 py-3 input-modern dark:bg-slate-700 dark:border-slate-600 text-gray-700 dark:text-slate-200 placeholder-gray-500 dark:placeholder-slate-400" readOnly />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                <kbd className="px-2 py-1 text-xs bg-gray-200 dark:bg-slate-600 rounded border border-gray-300 dark:border-slate-500 text-gray-600 dark:text-slate-300">⌘K</kbd>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-2">
            <Link to="/messages" className="relative p-3 hover:bg-lokey-50 dark:hover:bg-slate-700 rounded-2xl transition-all duration-300 group">
              <MessageCircle className="w-6 h-6 text-gray-600 dark:text-slate-400 group-hover:text-lokey-600" />
            </Link>
            <div className="relative" ref={notificationsRef}>
                <button onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} className="relative p-3 hover:bg-lokey-50 dark:hover:bg-slate-700 rounded-2xl transition-all duration-300 group">
                  <Bell className="w-6 h-6 text-gray-600 dark:text-slate-400 group-hover:text-lokey-600" />
                  {unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full flex items-center justify-center">
                        <span className="text-xs text-white font-medium">{unreadCount}</span>
                      </div>
                  )}
                </button>
                {isNotificationsOpen && <NotificationsPanel />}
            </div>
            <Link to="/settings" className="p-3 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-2xl transition-all duration-300 group">
              <Settings className="w-6 h-6 text-gray-600 dark:text-slate-400 group-hover:text-gray-800 dark:group-hover:text-slate-200" />
            </Link>
            {user && (
              <Link to="/profile" className="relative p-1 hover:bg-lokey-50 dark:hover:bg-slate-700 rounded-2xl transition-all duration-300 group">
                <img src={user.avatar} alt={user.fullName} className="w-10 h-10 rounded-xl object-cover ring-2 ring-transparent group-hover:ring-lokey-300 dark:group-hover:ring-lokey-500 transition-all" />
                {user.isVerified && (
                    <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-lokey-500 to-accent-500 rounded-full p-1 border-2 border-white dark:border-slate-800">
                        <Star className="w-3 h-3 text-white fill-current" />
                    </div>
                )}
              </Link>
            )}
          </div>
          <div className="md:hidden">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-3 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-2xl">
              {isMobileMenuOpen ? <X className="w-6 h-6 text-gray-600 dark:text-slate-300" /> : <Menu className="w-6 h-6 text-gray-600 dark:text-slate-300" />}
            </button>
          </div>
        </div>
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-gray-200/50 dark:border-slate-700/50 pt-4">
            <div className="space-y-2">
              {mobileNavLinks.map(link => (
                <Link 
                  key={link.text} 
                  to={link.to} 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200"
                >
                  <link.icon className="w-5 h-5 text-gray-600 dark:text-slate-300" />
                  <span className="text-gray-700 dark:text-slate-200">{link.text}</span>
                  {link.count && <span className="ml-auto bg-accent text-white text-xs px-2 py-1 rounded-full">{link.count}</span>}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;