import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Home, Compass, Clapperboard, Send, User, Settings, Shield, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import { useLocalization } from '../../context/LocalizationContext';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const { t } = useLocalization();

  const navLinks = [
    { to: '/', icon: Home, text: t('sidebar.home') },
    { to: '/explore', icon: Compass, text: t('sidebar.explore') },
    { to: '/reels', icon: Clapperboard, text: t('sidebar.reels') },
    { to: '/messages', icon: Send, text: t('sidebar.messages') },
    { to: '/profile', icon: User, text: t('sidebar.profile') },
  ];
  
  if (user?.isBusiness) {
    navLinks.push({ to: '/business/dashboard', icon: Building2, text: t('sidebar.dashboard') });
  }

  navLinks.push({ to: '/settings', icon: Settings, text: t('sidebar.settings') });
  
  if (user?.isAdmin) {
      navLinks.push({ to: '/admin', icon: Shield, text: t('sidebar.admin') });
  }

  if (!user) return null;

  return (
    <aside className="w-64 bg-white dark:bg-slate-800 p-6 border-r border-gray-200 dark:border-slate-700 flex-col justify-between hidden md:flex">
      <div>
        <Link to="/" className="mb-10 block">
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-pink">
                LOKEY
            </h1>
        </Link>

        <nav>
          <ul>
            {navLinks.map((link) => (
              <li key={link.to} className="mb-2">
                <NavLink
                  to={link.to}
                  end // Make sure home route isn't always active
                  className={({ isActive }) =>
                    `flex items-center space-x-4 p-3 rounded-lg transition-colors text-lg ${
                      isActive ? 'bg-accent text-white font-semibold' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                    }`
                  }
                >
                  <link.icon size={24} />
                  <span>{link.text}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-auto">
         <div className="flex items-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
            <Avatar src={user.avatar} alt={user.username} size="md" />
            <div className="ml-3">
                <p className="font-bold text-gray-900 dark:text-slate-100">{user.fullName}</p>
                <p className="text-sm text-gray-500 dark:text-slate-400">@{user.username}</p>
            </div>
         </div>
         <button 
           onClick={logout}
           className="w-full mt-4 text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-slate-400 transition-colors"
         >
           {t('sidebar.logout')}
         </button>
      </div>
    </aside>
  );
};

export default Sidebar;