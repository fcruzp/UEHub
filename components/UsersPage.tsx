
import React, { useState } from 'react';
import { User } from '../types';
import { I18N, ICONS } from '../constants';
import UserModal from './UserModal';

interface UsersPageProps {
  users: User[];
  setUsers: (users: User[]) => void;
  language: 'es' | 'en';
}

const UsersPage: React.FC<UsersPageProps> = ({ users, setUsers, language }) => {
  const t = I18N[language];
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const openUserModal = (user: User | null = null) => {
    setEditingUser(user);
    setIsUserModalOpen(true);
  };

  const handleUserSubmit = (userData: Partial<User>) => {
    if (!userData.username) return;

    if (editingUser) {
      const updatedUsers = users.map(u => u.id === editingUser.id ? { ...u, ...userData } as User : u);
      setUsers(updatedUsers);
    } else {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        username: userData.username || 'user',
        role: userData.role as any || 'developer',
        avatar: userData.avatar || `https://i.pravatar.cc/150?u=${Date.now()}`,
        password: userData.password || ''
      };
      setUsers([...users, newUser]);
    }
    setIsUserModalOpen(false);
  };

  const deleteUser = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(t.confirmDeleteUser)) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-indigo-500 shadow-lg shadow-indigo-900/20">
            {ICONS.Users}
          </div>
          <div>
            <h2 className="text-3xl font-black text-white leading-tight">{t.users}</h2>
            <p className="text-slate-500 font-medium tracking-tight">{t.usersDesc}</p>
          </div>
        </div>
        <button
          onClick={() => openUserModal()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl text-sm font-bold shadow-lg shadow-indigo-900/40 flex items-center space-x-2 transition-all active:scale-95"
        >
          {ICONS.UserPlus}
          <span>{t.createUser}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(u => (
          <div
            key={u.id}
            onClick={() => openUserModal(u)}
            className="bg-[#111621] border border-slate-800 rounded-2xl p-6 flex items-center justify-between hover:border-indigo-500/50 transition-all cursor-pointer group shadow-lg relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full -mr-12 -mt-12 group-hover:bg-indigo-500/10 transition-colors"></div>

            <div className="flex items-center space-x-4 relative z-10">
              <div className="relative">
                <img src={u.avatar} className="w-16 h-16 rounded-full border-4 border-slate-800 shadow-xl group-hover:scale-105 transition-transform duration-300" alt="" />
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#111621] ${u.role === 'admin' ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
              </div>
              <div>
                <h4 className="text-white font-bold group-hover:text-indigo-400 transition-colors truncate max-w-[140px]">{u.username}</h4>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-[9px] px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded uppercase font-bold tracking-widest">{u.role}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-1 relative z-10">
              <button
                onClick={(e) => deleteUser(u.id, e)}
                className="p-2 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all hover:bg-red-500/10 rounded-lg"
                title={t.delete}
              >
                {ICONS.Trash2}
              </button>
              <div className="p-2 text-slate-600 group-hover:text-indigo-400 transition-colors">
                {ICONS.Edit}
              </div>
            </div>
          </div>
        ))}
      </div>

      <UserModal
        isOpen={isUserModalOpen}
        user={editingUser}
        onClose={() => setIsUserModalOpen(false)}
        onSubmit={handleUserSubmit}
        language={language}
      />
    </div>
  );
};

export default UsersPage;
