import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Compass, Clapperboard, Send, User } from 'lucide-react';

const BottomNavBar: React.FC = () => {
  const navLinks = [
    { to: '/', icon: Home, text: 'Home' },
    { to: '/explore', icon: Compass, text: 'Explore' },
    { to: '/reels', icon: Clapperboard, text: 'Reels' },
    { to: '/messages', icon: Send, text: 'Messages' },
    { to: '/profile', icon: User, text: 'Profile' },
  ];

  const location = useLocation();
  const isReelsPage = location.pathname === '/reels';

  const navClasses = `md:hidden fixed bottom-0 left-0 right-0 h-16 flex justify-around items-center z-50 transition-colors ${
    isReelsPage ? 'bg-gradient-to-t from-black/50 to-transparent' : 'bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700'
  }`;

  return (
    <nav className={navClasses}>
      {navLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end
          className={({ isActive }) => {
            const baseClass = 'flex flex-col items-center justify-center w-full h-full transition-colors';
            if (isReelsPage) {
              return `${baseClass} ${isActive ? 'text-white font-bold' : 'text-white/80 hover:text-white'}`;
            }
            return `${baseClass} ${isActive ? 'text-accent' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100'}`;
          }}
        >
          <link.icon size={24} />
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNavBar;