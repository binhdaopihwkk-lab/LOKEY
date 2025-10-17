import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { X, Save, User as UserIcon, Mail, Shield, Camera, Upload, Trash2 } from 'lucide-react';
import { useLocalization } from '../../context/LocalizationContext';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, user }) => {
  const { updateUser } = useAuth();
  const { t } = useLocalization();
  const [activeTab, setActiveTab] = useState('basic');

  const [formData, setFormData] = useState({
    fullName: user.fullName,
    username: user.username,
    bio: user.bio || '',
    location: user.location || '',
    website: user.website || '',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFormData({
        fullName: user.fullName,
        username: user.username,
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || '',
      });
      setError('');
    }
  }, [isOpen, user]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    if (!formData.fullName.trim() || !formData.username.trim()) {
        setError(t('editProfile.error.notEmpty'));
        return;
    }
    const updatedUser: User = {
      ...user,
      ...formData,
    };
    updateUser(updatedUser);
    onClose();
  };

  if (!isOpen) return null;
  
  const NavItem: React.FC<{tabKey: string, icon: React.ElementType, label: string}> = ({ tabKey, icon: Icon, label }) => (
    <button 
        onClick={() => setActiveTab(tabKey)} 
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-left ${activeTab === tabKey ? 'bg-gradient-to-r from-lokey-100 dark:from-lokey-500/20 to-accent-100 dark:to-accent-500/20 text-lokey-700 dark:text-lokey-300' : 'text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700/50'}`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl border border-white/20 dark:border-slate-700/50 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-200/50 dark:border-slate-700/50 flex-shrink-0">
            <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-lokey-500 to-accent rounded-xl flex items-center justify-center">
                    <UserIcon className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 font-brand">{t('editProfile.title')}</h2>
            </div>
            <div className="flex items-center space-x-3">
                <button onClick={handleSave} className="btn-primary flex items-center space-x-2">
                    <Save className="w-4 h-4" />
                    <span>{t('editProfile.save')}</span>
                </button>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-2xl transition-colors duration-200">
                    <X className="w-5 h-5 text-gray-500 dark:text-slate-400" />
                </button>
            </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
            {/* Sidebar */}
            <div className="w-56 md:w-64 border-r border-gray-200/50 dark:border-slate-700/50 p-4 flex-shrink-0">
                <nav className="space-y-2">
                    <NavItem tabKey="basic" icon={UserIcon} label={t('editProfile.tabs.basic')} />
                    <NavItem tabKey="contact" icon={Mail} label={t('editProfile.tabs.contact')} />
                    <NavItem tabKey="privacy" icon={Shield} label={t('editProfile.tabs.privacy')} />
                </nav>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 overflow-y-auto">
                {activeTab === 'basic' && (
                    <div className="space-y-8">
                        {/* Profile Pictures */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 font-brand">{t('editProfile.pictures.title')}</h3>
                            <div className="relative">
                                <div className="w-full h-32 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-600 rounded-2xl overflow-hidden">
                                    {user.coverPhoto && <img src={user.coverPhoto} alt="Cover" className="w-full h-full object-cover" />}
                                </div>
                                <button className="absolute top-3 right-3 p-2 bg-black/50 backdrop-blur-sm rounded-full text-white hover:bg-black/70 transition-colors duration-200">
                                    <Camera className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="relative">
                                    <img src={user.avatar} alt="Avatar" className="w-20 h-20 rounded-2xl object-cover" />
                                    <button className="absolute -bottom-2 -right-2 p-2 bg-gradient-to-r from-lokey-500 to-accent rounded-full text-white hover:from-lokey-600 hover:to-accent-600 transition-all duration-200 shadow-lg">
                                        <Camera className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-600 dark:text-slate-300 mb-2">{t('editProfile.pictures.avatar')}</p>
                                    <div className="flex space-x-2">
                                        <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-200 rounded-xl hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors duration-200 text-sm">
                                            <Upload className="w-4 h-4" /><span>{t('editProfile.pictures.upload')}</span>
                                        </button>
                                        <button className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/50 rounded-xl transition-colors duration-200 text-sm">
                                            <Trash2 className="w-4 h-4" /><span>{t('editProfile.pictures.remove')}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Basic Info */}
                        <div className="space-y-4">
                             <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100 font-brand">{t('editProfile.basicInfo.title')}</h3>
                             {error && <p className="text-red-500 text-sm text-center p-2 bg-red-50 dark:bg-red-900/50 rounded-lg">{error}</p>}
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">{t('editProfile.basicInfo.displayNameLabel')}</label>
                                    <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} className="w-full input-modern"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">{t('editProfile.basicInfo.usernameLabel')}</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-slate-400">@</span>
                                        <input type="text" name="username" value={formData.username} onChange={handleInputChange} className="w-full pl-8 input-modern"/>
                                    </div>
                                </div>
                             </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">{t('editProfile.basicInfo.bioLabel')}</label>
                                <textarea name="bio" value={formData.bio} onChange={handleInputChange} className="w-full input-modern resize-none" rows={3} placeholder={t('editProfile.basicInfo.bioPlaceholder')} maxLength={150}></textarea>
                                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 text-right">{t('editProfile.basicInfo.charCount', { count: formData.bio.length })}</p>
                             </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">{t('editProfile.basicInfo.locationLabel')}</label>
                                    <input type="text" name="location" value={formData.location} onChange={handleInputChange} className="w-full input-modern"/>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">{t('editProfile.basicInfo.websiteLabel')}</label>
                                    <input type="url" name="website" value={formData.website} onChange={handleInputChange} className="w-full input-modern" placeholder="https://..."/>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {activeTab !== 'basic' && (
                     <div className="text-center py-20">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">{t('explore.comingSoonTitle', { tab: activeTab })}</h3>
                        <p className="text-gray-500 dark:text-slate-400">{t('explore.comingSoonDescription')}</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default EditProfileModal;