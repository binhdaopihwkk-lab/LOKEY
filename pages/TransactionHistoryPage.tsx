import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import { ArrowLeft, Search, CheckCircle, XCircle, Clock, DollarSign, List, BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PendingSubscription } from '../types';

// Helper function to format currency
const formatPrice = (price: string, locale: string) => {
    // This is a simplified price parser for mock data like "500.000 VNĐ" or "500000"
    const numberPrice = parseInt(price.replace(/\D/g, ''), 10);
    if (isNaN(numberPrice)) return price;
    if (locale !== 'vi') {
        return numberPrice.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + ' VNĐ';
    }
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(numberPrice);
};

const TransactionHistoryPage: React.FC = () => {
    const { subscriptionHistory } = useAuth();
    const { t, locale } = useLocalization();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const filteredHistory = useMemo(() => {
        // A simple date parsing for mock data like "2h ago", "1d ago"
        const parseDate = (timestamp: string): number => {
            const now = Date.now();
            const value = parseInt(timestamp);
            if (timestamp.includes('h ago')) return now - value * 60 * 60 * 1000;
            if (timestamp.includes('d ago')) return now - value * 24 * 60 * 60 * 1000;
            if (timestamp.includes('w ago')) return now - value * 7 * 24 * 60 * 60 * 1000;
            return now;
        };

        return subscriptionHistory
            .filter(sub => {
                const searchLower = searchTerm.toLowerCase();
                const matchesSearch = sub.user.fullName.toLowerCase().includes(searchLower) ||
                                      sub.user.username.toLowerCase().includes(searchLower) ||
                                      sub.planName.toLowerCase().includes(searchLower);
                
                const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;

                return matchesSearch && matchesStatus;
            })
            .sort((a, b) => parseDate(b.timestamp) - parseDate(a.timestamp));
    }, [subscriptionHistory, searchTerm, statusFilter]);
    
    const stats = useMemo(() => {
        const totalRevenue = subscriptionHistory
            .filter(s => s.status === 'approved')
            .reduce((sum, s) => sum + parseInt(s.price.replace(/\D/g, ''), 10), 0);
        
        const totalTransactions = subscriptionHistory.length;
        const pendingCount = subscriptionHistory.filter(s => s.status === 'pending').length;

        return { totalRevenue, totalTransactions, pendingCount };
    }, [subscriptionHistory]);

    const StatusBadge: React.FC<{ status: 'approved' | 'pending' | 'rejected' }> = ({ status }) => {
        const styles = {
            approved: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
            pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
            rejected: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
        };
        const icons = {
            approved: <CheckCircle className="w-3 h-3 mr-1.5" />,
            pending: <Clock className="w-3 h-3 mr-1.5" />,
            rejected: <XCircle className="w-3 h-3 mr-1.5" />,
        };
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
                {icons[status]}
                {t(`transactionHistory.status.${status}`)}
            </span>
        );
    };

    const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string | number, color: string }> = ({ icon: Icon, title, value, color }) => (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-6 rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
                <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-slate-100">{value}</p>
            </div>
        </div>
    );
    
    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-3 mb-6">
                <Link to="/admin" className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200">
                    <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-slate-300" />
                </Link>
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                    <List className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('transactionHistory.title')}</h1>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard icon={DollarSign} title={t('transactionHistory.stats.totalRevenue')} value={formatPrice(stats.totalRevenue.toString(), locale)} color="bg-gradient-to-br from-green-500 to-emerald-600" />
                <StatCard icon={BarChart2} title={t('transactionHistory.stats.totalTransactions')} value={stats.totalTransactions} color="bg-gradient-to-br from-blue-500 to-indigo-600" />
                <StatCard icon={Clock} title={t('transactionHistory.stats.pendingTransactions')} value={stats.pendingCount} color="bg-gradient-to-br from-yellow-500 to-amber-600" />
            </div>
            
            {/* Table */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 overflow-hidden">
                <div className="p-4 md:p-6">
                     <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder={t('transactionHistory.searchPlaceholder')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-modern pl-12 md:max-w-xs w-full"
                            />
                        </div>
                        <div className="flex items-center space-x-2 bg-gray-100 dark:bg-slate-700/50 p-1 rounded-lg self-start md:self-auto">
                            <button onClick={() => setStatusFilter('all')} className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${statusFilter === 'all' ? 'bg-white dark:bg-slate-600 text-lokey-600 dark:text-white shadow' : 'text-gray-500 dark:text-slate-300'}`}>{t('transactionHistory.filter.all')}</button>
                            <button onClick={() => setStatusFilter('pending')} className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${statusFilter === 'pending' ? 'bg-white dark:bg-slate-600 text-lokey-600 dark:text-white shadow' : 'text-gray-500 dark:text-slate-300'}`}>{t('transactionHistory.filter.pending')}</button>
                            <button onClick={() => setStatusFilter('approved')} className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${statusFilter === 'approved' ? 'bg-white dark:bg-slate-600 text-lokey-600 dark:text-white shadow' : 'text-gray-500 dark:text-slate-300'}`}>{t('transactionHistory.filter.approved')}</button>
                            <button onClick={() => setStatusFilter('rejected')} className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${statusFilter === 'rejected' ? 'bg-white dark:bg-slate-600 text-lokey-600 dark:text-white shadow' : 'text-gray-500 dark:text-slate-300'}`}>{t('transactionHistory.filter.rejected')}</button>
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-700">
                        <thead className="bg-gray-50 dark:bg-slate-700/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('transactionHistory.table.user')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('transactionHistory.table.plan')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('transactionHistory.table.amount')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('transactionHistory.table.status')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('transactionHistory.table.date')}</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-200 dark:divide-slate-700">
                            {filteredHistory.map(sub => (
                                <tr key={sub.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <img className="h-10 w-10 rounded-full object-cover" src={sub.user.avatar} alt={sub.user.fullName} />
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900 dark:text-slate-100">{sub.user.fullName}</div>
                                                <div className="text-sm text-gray-500 dark:text-slate-400">@{sub.user.username}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-slate-100">{sub.planName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-slate-100">{formatPrice(sub.price, locale)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={sub.status} /></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-400">{sub.timestamp}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TransactionHistoryPage;
