
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { I18N, ICONS } from '../constants';

interface UserModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (user: Partial<User>) => void;
  language: 'es' | 'en';
}

const UserModal: React.FC<UserModalProps> = ({ user, isOpen, onClose, onSubmit, language }) => {
  const t = I18N[language];
  const [formData, setFormData] = useState<Partial<User>>({
    username: '',
    role: 'developer',
    avatar: '',
    password: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({ ...user, password: user.password || '' });
    } else {
      setFormData({
        username: '',
        role: 'developer',
        avatar: `https://i.pravatar.cc/150?u=${Math.random()}`,
        password: ''
      });
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111621] border border-slate-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/20">
          <h3 className="text-xl font-bold text-white">{user ? t.editUser : t.createUser}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            {ICONS.X}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <img src={formData.avatar} className="w-24 h-24 rounded-full border-4 border-slate-800 shadow-2xl" alt="Avatar Preview" />
              <div className="absolute bottom-0 right-0 p-1.5 bg-blue-600 rounded-full border-2 border-[#111621] text-white">
                {ICONS.Edit}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">{t.username}</label>
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 text-white focus:outline-none"
              placeholder="Eje: jsmith"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">{t.password}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                {ICONS.Lock}
              </span>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl py-3 pl-10 pr-3 text-sm focus:ring-2 focus:ring-blue-500 text-white focus:outline-none"
                placeholder="********"
              />
            </div>
            <p className="text-[9px] text-slate-600 px-2">{t.passwordHint}</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">{t.role}</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
              className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 text-white focus:outline-none"
            >
              <option value="admin">{t.admin}</option>
              <option value="developer">{t.developer}</option>
              <option value="guest">{t.guest}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">{t.avatarUrl}</label>
            <input
              type="text"
              value={formData.avatar}
              onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
              className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 text-white focus:outline-none"
              placeholder="https://..."
            />
          </div>

          <div className="pt-4 flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl font-bold text-sm text-slate-400 bg-slate-800 hover:text-white transition-all"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-900/30 transition-all"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;
