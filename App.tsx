
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Layout from './components/Layout';
import ProjectCard from './components/ProjectCard';
import ProjectModal from './components/ProjectModal';
import SettingsPage from './components/SettingsPage';
import UsersPage from './components/UsersPage';
import UserModal from './components/UserModal';
import ScanningModal from './components/ScanningModal';
import { ApiService } from './services/api';
import { UEProject, AppSettings, User, ProjectStatus } from './types';
import { I18N, ICONS } from './constants';

const DEFAULT_SETTINGS: AppSettings = {
  language: 'es',
  enginePaths: [],
  scanningPaths: [],
  theme: 'dark'
};

const DEFAULT_USERS: User[] = [
  { id: '1', username: 'admin', password: 'admin', role: 'admin', avatar: 'https://i.pravatar.cc/150?u=admin' },
  { id: '2', username: 'dev_user', password: 'dev', role: 'developer', avatar: 'https://i.pravatar.cc/150?u=dev' }
];

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('projects');
  const [projects, setProjects] = useState<UEProject[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProject, setSelectedProject] = useState<UEProject | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [users, setUsers] = useState<User[]>(DEFAULT_USERS);
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USERS[0]);
  const [isLoading, setIsLoading] = useState(true);

  // Scanning Modal State
  const [isScanningModalOpen, setIsScanningModalOpen] = useState(false);
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [isScanCompleted, setIsScanCompleted] = useState(false);
  const scanIntervalRef = useRef<number | null>(null);

  // Authentication states
  const [loginUser, setLoginUser] = useState('admin');
  const [loginPass, setLoginPass] = useState('admin');

  // Profile Editor Modal State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const projectsData = await ApiService.getProjects();
      setProjects(projectsData);

      const settingsData = await ApiService.getSettings();
      if (settingsData && settingsData.app_settings) {
        setSettings(prev => ({ ...prev, ...settingsData.app_settings }));
      }

      const usersData = await ApiService.getUsers();
      if (usersData && usersData.length > 0) {
        setUsers(usersData);
        const updatedMe = usersData.find(u => u.id === currentUser.id);
        if (updatedMe) setCurrentUser(updatedMe);
      }
    } catch (err) {
      console.error("Error loading initial data:", err);
    }
    setIsLoading(false);
  };

  const handleSettingsUpdate = async (newSettings: AppSettings) => {
    setSettings(newSettings);
    await ApiService.saveSettings('app_settings', newSettings);
    // Reload projects to ensure the list reflects any changes relative to the new settings
    await loadData();
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = users.find(u => u.username === loginUser && (u.password === loginPass || (!u.password && loginPass === 'admin')));
    if (foundUser) {
      setCurrentUser(foundUser);
      setIsAuthenticated(true);
    } else {
      alert(I18N[settings.language].invalidCredentials);
    }
  };

  const handleLaunch = async (project: UEProject) => {
    const version = project.uprojectData.EngineAssociation;
    // Find engine path that contains the version string (e.g., "5.3")
    let enginePath = settings.enginePaths.find(p => p.includes(`UE_${version}`) || p.includes(version));

    // Fallback to first path if no version match found
    if (!enginePath && settings.enginePaths.length > 0) {
      enginePath = settings.enginePaths[0];
    }

    await ApiService.launchEditor(project.path, enginePath);
  };

  const handleUpdateProject = async (updated: UEProject) => {
    await ApiService.updateProject(updated);
    setProjects(projects.map(p => p.id === updated.id ? updated : p));
  };

  const stopScan = useCallback(() => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    setIsScanCompleted(true);
    setScanLogs(prev => [...prev, '--- ESCANEO DETENIDO POR EL USUARIO ---']);
  }, []);

  const handleScan = async () => {
    if (settings.scanningPaths.length === 0) {
      alert(I18N[settings.language].scanPathMissing);
      setActiveTab('settings');
      return;
    }

    try {
      await ApiService.scanFolders(settings.scanningPaths);
      setIsScanningModalOpen(true);
      setIsScanCompleted(false);
      setScanLogs([I18N[settings.language].scanStartedServer]);

      // Poll for logs
      scanIntervalRef.current = window.setInterval(async () => {
        try {
          const { logs, is_completed } = await ApiService.getScanLogs();
          setScanLogs(logs);
          if (is_completed) {
            if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
            setIsScanCompleted(true);
            loadData(); // Refresh project list
          }
        } catch (err) {
          console.error("Error polling logs:", err);
        }
      }, 1000);
    } catch (err) {
      alert(I18N[settings.language].scanError + err);
    }
  };

  const handleProfileUpdate = async (userData: Partial<User>) => {
    const updatedUser = { ...currentUser, ...userData } as User;
    await ApiService.saveUser(updatedUser);
    await loadData(); // Refresh users list and current user
    setIsProfileModalOpen(false);
  };

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0b0e14] flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="bg-[#111621] border border-slate-800 p-8 rounded-3xl shadow-2xl space-y-8">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-blue-900/40 transform -rotate-6">
                <span className="text-3xl font-bold italic text-white">UE</span>
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight">{I18N[settings.language].appTitle}</h1>
              <p className="text-slate-500 text-sm font-medium">{I18N[settings.language].subtitle}</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">{I18N[settings.language].userLabel}</label>
                <input
                  type="text"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2">{I18N[settings.language].passwordLabel}</label>
                <input
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-xl shadow-lg shadow-blue-900/30 transition-all uppercase tracking-widest"
              >
                {I18N[settings.language].loginBtn}
              </button>
            </form>

            <div className="text-center">
              <span className="text-xs text-slate-600 font-medium">{I18N[settings.language].loginHint}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'projects':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-black text-white mb-1">{I18N[settings.language].projects}</h2>
                <p className="text-slate-500 font-medium tracking-tight">{I18N[settings.language].subtitle}</p>
              </div>
              <div className="flex space-x-3">
                <div className="bg-[#111621] border border-slate-800 rounded-xl px-4 py-2 flex items-center space-x-3 shadow-sm">
                  <span className="text-slate-500">{ICONS.Clock}</span>
                  <span className="text-xs font-bold text-slate-400">{I18N[settings.language].total}: {filteredProjects.length}</span>
                </div>
                <button
                  onClick={handleScan}
                  disabled={isLoading}
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center space-x-2"
                >
                  <span className={isLoading ? 'animate-spin text-blue-400' : ''}>{ICONS.HardDrive}</span>
                  <span>{isLoading ? I18N[settings.language].scanning : I18N[settings.language].scan}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProjects.map(p => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  language={settings.language}
                  onLaunch={handleLaunch}
                  onClick={setSelectedProject}
                />
              ))}
            </div>

            {filteredProjects.length === 0 && !isLoading && (
              <div className="flex flex-col items-center justify-center py-40 text-slate-500 bg-[#111621]/30 rounded-3xl border border-slate-800/50 shadow-inner">
                <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-6 text-slate-400">
                  {searchTerm ? ICONS.Search : ICONS.FolderTree}
                </div>
                <h3 className="text-lg font-bold text-slate-300 mb-2">
                  {searchTerm ? I18N[settings.language].noResults.replace('{term}', searchTerm) : I18N[settings.language].noProjectsFound}
                </h3>
                <p className="max-w-xs text-center text-sm font-medium text-slate-500 leading-relaxed">
                  {searchTerm
                    ? I18N[settings.language].tryAnotherSearch
                    : I18N[settings.language].configurePathsDesc
                  }
                </p>
                {!searchTerm && (
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="mt-8 text-blue-500 hover:text-blue-400 text-sm font-bold flex items-center space-x-2 transition-colors"
                  >
                    <span>{I18N[settings.language].goSettings}</span>
                    {ICONS.ExternalLink}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      case 'settings':
        return <SettingsPage settings={settings} setSettings={handleSettingsUpdate} />;
      case 'users':
        return <UsersPage users={users} setUsers={setUsers} language={settings.language} />;
      default:
        return null;
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      settings={settings}
      user={currentUser}
      onLogout={() => setIsAuthenticated(false)}
      onEditProfile={() => setIsProfileModalOpen(true)}
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
    >
      {renderContent()}

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          language={settings.language}
          onClose={() => setSelectedProject(null)}
          onUpdate={handleUpdateProject}
          onLaunch={handleLaunch}
        />
      )}

      {/* Profile Modal triggered from sidebar */}
      <UserModal
        isOpen={isProfileModalOpen}
        user={currentUser}
        onClose={() => setIsProfileModalOpen(false)}
        onSubmit={handleProfileUpdate}
        language={settings.language}
      />

      {/* Floating Scan Simulation Modal */}
      <ScanningModal
        isOpen={isScanningModalOpen}
        isCompleted={isScanCompleted}
        logs={scanLogs}
        onClose={() => setIsScanningModalOpen(false)}
        onStop={stopScan}
        language={settings.language}
      />
    </Layout>
  );
};

export default App;
