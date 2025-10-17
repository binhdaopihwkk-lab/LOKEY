import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import ReelsPage from './pages/ReelsPage';
import MessagesPage from './pages/MessagesPage';
import ProfilePage from './pages/ProfilePage';
import BusinessPage from './pages/BusinessPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import LocationsPage from './pages/LocationsPage';
import SettingsPage from './pages/SettingsPage';
import AdminPage from './pages/AdminPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PostProvider } from './context/PostContext';
import { ThemeProvider } from './context/ThemeContext';
import { LocalizationProvider } from './context/LocalizationContext';
import AdminRoute from './components/admin/AdminRoute';
import BusinessRoute from './components/admin/BusinessRoute';
import ChatPage from './pages/ChatPage';
import BusinessDashboardPage from './pages/BusinessDashboardPage';
import TransactionHistoryPage from './pages/TransactionHistoryPage';
import UpgradeBusinessPage from './pages/UpgradeBusinessPage';
import LiveStreamPage from './pages/LiveStreamPage';

// A protected route component to ensure user is logged in
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    if (!user) {
        return <Navigate to="/login" />;
    }
    return <>{children}</>;
};

const AppRoutes: React.FC = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route 
                path="/live/:username" 
                element={
                    <ProtectedRoute>
                        <LiveStreamPage />
                    </ProtectedRoute>
                } 
            />
            <Route 
                path="/*"
                element={
                    <ProtectedRoute>
                        <MainLayout>
                            <Routes>
                                <Route path="/" element={<HomePage />} />
                                <Route path="/explore" element={<ExplorePage />} />
                                <Route path="/reels" element={<ReelsPage />} />
                                <Route path="/messages" element={<MessagesPage />} />
                                <Route path="/messages/:id" element={<ChatPage />} />
                                <Route path="/locations" element={<LocationsPage />} />
                                <Route path="/settings" element={<SettingsPage />} />
                                <Route path="/profile/:username?" element={<ProfilePage />} />
                                <Route path="/business/:id" element={<BusinessPage />} />
                                <Route path="/upgrade-business" element={<UpgradeBusinessPage />} />
                                <Route path="/business/dashboard" element={
                                    <BusinessRoute>
                                        <BusinessDashboardPage />
                                    </BusinessRoute>
                                } />
                                <Route path="/admin" element={
                                    <AdminRoute>
                                        <AdminPage />
                                    </AdminRoute>
                                } />
                                <Route path="/admin/transactions" element={
                                    <AdminRoute>
                                        <TransactionHistoryPage />
                                    </AdminRoute>
                                } />
                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        </MainLayout>
                    </ProtectedRoute>
                }
            />
        </Routes>
    );
}

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LocalizationProvider>
        <Router>
            <AuthProvider>
                <PostProvider>
                    <AppRoutes />
                </PostProvider>
            </AuthProvider>
        </Router>
      </LocalizationProvider>
    </ThemeProvider>
  );
};

export default App;