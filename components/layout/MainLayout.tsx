import React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import BottomNavBar from './BottomNavBar';
import Header from './Header';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const location = useLocation();
  const { pathname } = location;

  const isReelsPage = pathname === '/reels';
  const isMessagesPage = pathname.startsWith('/messages');
  const isLocationsPage = pathname === '/locations';
  const isFullScreenPage = isReelsPage || isMessagesPage || isLocationsPage;

  const isHomePage = pathname === '/';
  const isExplorePage = pathname === '/explore';
  const isProfilePage = pathname.startsWith('/profile');
  const isAdminPage = pathname === '/admin';
  const isBusinessDashboardPage = pathname === '/business/dashboard';

  const mainTagClass = `flex-1 ${isFullScreenPage ? 'overflow-hidden' : 'overflow-y-auto pt-20'}`;
  
  let maxWidthClass = 'max-w-3xl'; // Default for pages like settings
  if (isHomePage) maxWidthClass = 'max-w-2xl';
  if (isExplorePage) maxWidthClass = 'max-w-6xl';
  if (isProfilePage) maxWidthClass = 'max-w-4xl';
  if (isAdminPage || isBusinessDashboardPage) maxWidthClass = 'max-w-6xl';
  
  const mainContentContainerClass = isFullScreenPage
    ? 'h-full'
    : `mx-auto w-full ${maxWidthClass} pb-20 md:pb-0`;

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main id="main-content" className={mainTagClass}>
          <div className={mainContentContainerClass}>
            {children}
          </div>
        </main>
      </div>
      <BottomNavBar />
    </div>
  );
};

export default MainLayout;