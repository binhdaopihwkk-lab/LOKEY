import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Chrome, Apple } from 'lucide-react';
import { useLocalization } from '../context/LocalizationContext';
import Spinner from '../components/ui/Spinner';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useLocalization();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    const isLoggedIn = await login(username, password);
    
    if (isLoggedIn) {
      navigate('/');
    } else {
      setError(t('error.invalidCredentials'));
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-slate-900 p-4 font-sans">
      <div className="w-full max-w-sm mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-purple to-brand-pink mb-2">
                LOKEY
            </h1>
            <p className="text-gray-600 dark:text-slate-400">{t('signInToYourAccount')}</p>
        </div>
        
        <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-2xl dark:shadow-slate-900/50">
            <form className={`space-y-4 ${isShaking ? 'animate-shake' : ''}`} onSubmit={handleSubmit}>
                <div>
                    <input
                        type="text"
                        className="w-full px-4 py-4 bg-gray-50 dark:bg-slate-700 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all duration-200 border-gray-200 dark:border-slate-600 dark:text-white"
                        placeholder={t('username')}
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        autoComplete="username"
                    />
                </div>
                <div className="relative">
                    <input
                        type={showPassword ? 'text' : 'password'}
                        className="w-full px-4 py-4 pr-12 bg-gray-50 dark:bg-slate-700 border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple focus:border-transparent transition-all duration-200 border-gray-200 dark:border-slate-600 dark:text-white"
                        placeholder={t('password')}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
                
                {error && <p className="text-red-500 text-sm text-center pt-1">{error}</p>}
                
                <div className="text-right text-sm">
                    <button type="button" className="text-brand-purple hover:text-brand-pink font-medium">
                        {t('forgotPassword')}
                    </button>
                </div>

                <button 
                  className="w-full bg-gradient-to-r from-brand-purple to-brand-pink text-white font-semibold py-4 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] flex justify-center items-center disabled:opacity-75 disabled:cursor-not-allowed"
                  disabled={isLoading}
                >
                    {isLoading ? <Spinner size="sm" colorClass="border-white" /> : t('signIn')}
                </button>
            </form>

            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300 dark:border-slate-600"></div></div>
                <div className="relative flex justify-center text-sm"><span className="px-4 bg-white dark:bg-slate-800 text-gray-500 dark:text-slate-400">{t('or')}</span></div>
            </div>

            <div className="space-y-3">
                <button className="w-full flex items-center justify-center space-x-3 px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors duration-200">
                    <Chrome className="w-5 h-5 text-blue-500" />
                    <span className="font-medium text-gray-700 dark:text-slate-200">{t('continueWithGoogle')}</span>
                </button>
                <button className="w-full flex items-center justify-center space-x-3 px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors duration-200">
                    <Apple className="w-5 h-5 text-black dark:text-white" />
                    <span className="font-medium text-gray-700 dark:text-slate-200">{t('continueWithApple')}</span>
                </button>
            </div>
        </div>

        <div className="text-center mt-6">
            <p className="text-gray-600 dark:text-slate-400">
                {t('dontHaveAnAccount')}{' '}
                <Link to="/signup" className="text-brand-purple hover:text-brand-pink font-semibold">
                    {t('signUp')}
                </Link>
            </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;