
import React from 'react';
import { I18N, ICONS } from '../constants';
import { AppSettings, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings: AppSettings;
  user: User;
  onLogout: () => void;
  onEditProfile: () => void;
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  activeTab,
  setActiveTab,
  settings,
  user,
  onLogout,
  onEditProfile,
  searchTerm,
  onSearchChange
}) => {
  const t = I18N[settings.language];

  const NavItem = ({ id, label, icon }: { id: string; label: string; icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-[#0b0e14]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#111621] border-r border-slate-800 flex flex-col p-4 z-40">
        <div className="flex items-center space-x-3 px-2 mb-10">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-xl font-bold italic">UE</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Hub Pro</span>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem id="projects" label={t.projects} icon={ICONS.LayoutGrid} />
          <NavItem id="users" label={t.users} icon={ICONS.Users} />
          <NavItem id="settings" label={t.settings} icon={ICONS.Settings} />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <button
            onClick={onEditProfile}
            className="w-full flex items-center space-x-3 px-2 py-3 mb-4 rounded-xl hover:bg-slate-800/50 transition-all text-left group"
          >
            <div className="relative">
              <img src={user.avatar} alt={user.username} className="w-10 h-10 rounded-full border-2 border-slate-700 group-hover:border-blue-500 transition-colors" />
              <div className="absolute -bottom-1 -right-1 bg-blue-600 rounded-full p-0.5 border border-[#111621] opacity-0 group-hover:opacity-100 transition-opacity">
                {ICONS.Edit}
              </div>
            </div>
            <div className="flex flex-col flex-1 overflow-hidden">
              <span className="text-sm font-semibold text-white truncate group-hover:text-blue-400">{user.username}</span>
              <span className="text-xs text-slate-500 uppercase tracking-wider">{user.role}</span>
            </div>
          </button>
          <button
            onClick={onLogout}
            className="w-full text-left px-4 py-2 text-sm text-slate-500 hover:text-red-400 transition-colors"
          >
            {t.logout}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col bg-[#0b0e14]">
        {/* Header */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-[#111621]/80 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex-1 max-w-xl">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                {ICONS.Search}
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.search}
                className="w-full bg-[#0b0e14] border border-slate-700 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-900/30">
              {ICONS.Plus}
              <span>{t.newProject}</span>
            </button>
          </div>
        </header>

        {/* Page Area */}
        <div className="p-8 min-h-[calc(100vh-64px)]">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
