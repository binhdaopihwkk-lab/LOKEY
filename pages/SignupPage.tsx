import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Chrome, Apple } from 'lucide-react';
import { useLocalization } from '../context/LocalizationContext';
import Spinner from '../components/ui/Spinner';

const SignupPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { signup } = useAuth();
  const { t } = useLocalization();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError(t('error.passwordMismatch'));
      return;
    }

    setIsLoading(true);
    const result = await signup(fullName, username, password);
    setIsLoading(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.messageKey ? t(result.messageKey) : t('error.unknown'));
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-slate-900 p-4 font-sans">
      <div className="w-full max-w-sm mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-pink mb-2">
                LOKEY
            </h1>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-4 mb-2">
                {t('createAccount')}
            </h2>
            <p className="text-gray-600 dark:text-slate-400">{t('joinLokeyCommunity')}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-2xl dark:shadow-slate-900/50">
            <form className="space-y-4" onSubmit={handleSubmit}>
                <input
                    type="text"
                    className="w-full px-4 py-4 bg-gray-50 dark:bg-slate-700 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all duration-200 border-gray-200 dark:border-slate-600 dark:text-white"
                    placeholder={t('fullName')}
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    required
                />
                <input
                    type="text"
                    className="w-full px-4 py-4 bg-gray-50 dark:bg-slate-700 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all duration-200 border-gray-200 dark:border-slate-600 dark:text-white"
                    placeholder={t('username')}
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                />
                <div className="relative">
                    <input
                        type={showPassword ? 'text' : 'password'}
                        className="w-full px-4 py-4 pr-12 bg-gray-50 dark:bg-slate-700 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all duration-200 border-gray-200 dark:border-slate-600 dark:text-white"
                        placeholder={`${t('password')} (6+ ${t('error.passwordTooShort').split(' ').pop()})`}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                     <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200">
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
                <div className="relative">
                    <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        className="w-full px-4 py-4 pr-12 bg-gray-50 dark:bg-slate-700 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all duration-200 border-gray-200 dark:border-slate-600 dark:text-white"
                        placeholder={t('confirmPassword')}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        required
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200">
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
                
                {error && <p className="text-red-500 text-sm text-center pt-1">{error}</p>}
                
                <button 
                  className="w-full bg-gradient-to-r from-brand-purple to-brand-pink text-white font-semibold py-4 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] mt-2 flex justify-center items-center disabled:opacity-75 disabled:cursor-not-allowed"
                  disabled={isLoading}
                >
                    {isLoading ? <Spinner size="sm" colorClass="border-white" /> : t('signUp')}
                </button>
            </form>
        </div>
        <div className="text-center mt-6">
            <p className="text-gray-600 dark:text-slate-400">
                {t('alreadyHaveAnAccount')}{' '}
                <Link to="/login" className="text-brand-purple hover:text-brand-pink font-semibold">
                    {t('signIn')}
                </Link>
            </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;