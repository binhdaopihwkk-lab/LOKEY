import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocalization } from '../context/LocalizationContext';
import { SubscriptionPlan } from '../types';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const formatPrice = (price: string, locale: string) => {
    const numberPrice = parseInt(price.replace(/\D/g, ''), 10);
    if (isNaN(numberPrice)) return price;
    if (locale === 'vi') {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(numberPrice);
    }
    // Simple formatting for other locales, as VND is specific
    return numberPrice.toLocaleString() + ' VND';
};

const UpgradeBusinessPage: React.FC = () => {
    const { user, subscriptionPlans, paymentConfig, submitSubscriptionRequest } = useAuth();
    const { t, locale } = useLocalization();
    const navigate = useNavigate();
    
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Filter to show only the 5 business-specific plans
    const businessPlans = subscriptionPlans.filter(p => 
        ['bronze', 'silver', 'gold', 'platinum', 'diamond'].includes(p.key)
    );

    const handleSelectPlan = (plan: SubscriptionPlan) => {
        setSelectedPlan(plan);
    };
    
    const handleSubmitRequest = () => {
        if (!selectedPlan || !user) return;

        setIsSubmitting(true);
        // In this mock app, we assume the user has paid and we submit the request directly.
        submitSubscriptionRequest(selectedPlan);
        alert(t('alert.businessRequestSubmitted'));
        navigate('/settings');
        setIsSubmitting(false);
    };

    const transferMemo = selectedPlan && user ? `UPGRADE ${selectedPlan.key.toUpperCase()} ${user.username}` : '';
    
    // Construct VietQR URL for easy payment
    const qrCodeUrl = selectedPlan ? 
        `https://img.vietqr.io/image/${paymentConfig.bankId}-${paymentConfig.accountNumber}-compact2.png?amount=${selectedPlan.price}&addInfo=${encodeURIComponent(transferMemo)}&accountName=${encodeURIComponent(paymentConfig.accountName)}`
        : '';
        
    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            <div className="flex items-center space-x-3 mb-8">
                <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors duration-200">
                    <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-slate-300" />
                </button>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('upgradeBusiness.title')}</h1>
            </div>

            {/* Step 1: Plan Selection */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 font-brand mb-1">{t('upgradeBusiness.step1.title')}</h2>
                <p className="text-gray-600 dark:text-slate-400 mb-6">{t('upgradeBusiness.step1.subtitle')}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {businessPlans.map(plan => (
                        <button 
                            key={plan.key}
                            onClick={() => handleSelectPlan(plan)}
                            className={`p-6 rounded-2xl text-left border-2 transition-all duration-300 transform hover:scale-105 ${selectedPlan?.key === plan.key ? 'border-lokey-500 bg-lokey-50/50 dark:bg-lokey-500/10 shadow-lg' : 'border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50'}`}
                        >
                            <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">{plan.name}</h3>
                            <p className="text-gray-500 dark:text-slate-400 text-sm mb-4">{plan.duration}</p>
                            <p className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-pink">
                                {formatPrice(plan.price, locale)}
                            </p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Step 2: Payment */}
            {selectedPlan && (
                <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-lg dark:shadow-none border border-white/20 dark:border-slate-700/50 p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 font-brand mb-1">{t('upgradeBusiness.step2.title')}</h2>
                    <p className="text-gray-600 dark:text-slate-400 mb-6">{t('upgradeBusiness.step2.subtitle')}</p>
                    
                    <div className="flex flex-col md:flex-row gap-8">
                        {/* QR Code */}
                        <div className="flex-shrink-0 text-center">
                            <div className="bg-white p-4 rounded-xl inline-block shadow-md">
                                <img src={qrCodeUrl} alt="QR Code for payment" className="w-48 h-48" />
                            </div>
                            <p className="text-sm text-gray-500 dark:text-slate-400 mt-2">{t('upgradeBusiness.payment.scanQR')}</p>
                        </div>
                        
                        {/* Payment Details */}
                        <div className="flex-1 space-y-4">
                            <div className="p-4 bg-gray-100/50 dark:bg-slate-700/50 rounded-xl">
                                <p className="text-sm text-gray-500 dark:text-slate-400">{t('upgradeBusiness.payment.bankName')}</p>
                                <p className="font-semibold text-gray-800 dark:text-slate-200">MB Bank</p>
                            </div>
                             <div className="p-4 bg-gray-100/50 dark:bg-slate-700/50 rounded-xl">
                                <p className="text-sm text-gray-500 dark:text-slate-400">{t('upgradeBusiness.payment.accountName')}</p>
                                <p className="font-semibold text-gray-800 dark:text-slate-200">{paymentConfig.accountName}</p>
                            </div>
                             <div className="p-4 bg-gray-100/50 dark:bg-slate-700/50 rounded-xl">
                                <p className="text-sm text-gray-500 dark:text-slate-400">{t('upgradeBusiness.payment.accountNumber')}</p>
                                <p className="font-semibold text-gray-800 dark:text-slate-200">{paymentConfig.accountNumber}</p>
                            </div>
                             <div className="p-4 bg-gray-100/50 dark:bg-slate-700/50 rounded-xl">
                                <p className="text-sm text-gray-500 dark:text-slate-400">{t('upgradeBusiness.payment.amount')}</p>
                                <p className="font-semibold text-gray-800 dark:text-slate-200">{formatPrice(selectedPlan.price, locale)}</p>
                            </div>
                            <div className="p-4 bg-orange-100/50 dark:bg-orange-500/10 rounded-xl border-l-4 border-orange-500">
                                <p className="text-sm text-orange-800 dark:text-orange-300">{t('upgradeBusiness.payment.memoLabel')}</p>
                                <p className="font-semibold font-mono text-orange-900 dark:text-orange-200 break-all">{transferMemo}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="mt-8 text-center">
                        <button
                            onClick={handleSubmitRequest}
                            disabled={isSubmitting}
                            className="w-full md:w-auto flex items-center justify-center space-x-2 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-70"
                        >
                            <CheckCircle className="w-5 h-5" />
                            <span className="font-semibold text-lg">{t('upgradeBusiness.submit')}</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UpgradeBusinessPage;