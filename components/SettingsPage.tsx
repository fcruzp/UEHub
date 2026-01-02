
import React, { useState, useEffect } from 'react';
import { AppSettings } from '../types';
import { I18N, ICONS } from '../constants';
import { ApiService } from '../services/api';

interface SettingsPageProps {
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ settings, setSettings }) => {
  const t = I18N[settings.language];
  const [newScanPath, setNewScanPath] = useState('');
  const [newEnginePath, setNewEnginePath] = useState('');

  const addScanPath = () => {
    if (newScanPath && !settings.scanningPaths.includes(newScanPath)) {
      setSettings({ ...settings, scanningPaths: [...settings.scanningPaths, newScanPath] });
      setNewScanPath('');
    }
  };

  const addEnginePath = () => {
    if (newEnginePath && !settings.enginePaths.includes(newEnginePath)) {
      setSettings({ ...settings, enginePaths: [...settings.enginePaths, newEnginePath] });
      setNewEnginePath('');
    }
  };

  const handlePickScanningPath = async () => {
    const picked = await ApiService.pickDirectory();
    if (picked) {
      setNewScanPath(picked);
    }
  };

  const handlePickEnginePath = async () => {
    const picked = await ApiService.pickDirectory();
    if (picked) {
      // We save the directory path; the backend will find the correct executable (UE4/UE5)
      setNewEnginePath(picked);
    }
  };

  const removeScanPath = (path: string) => {
    setSettings({ ...settings, scanningPaths: settings.scanningPaths.filter(p => p !== path) });
  };

  const removeEnginePath = (path: string) => {
    setSettings({ ...settings, enginePaths: settings.enginePaths.filter(p => p !== path) });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
      <section>
        <div className="flex items-center space-x-4 mb-8">
          <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-blue-500 shadow-lg shadow-blue-900/20">
            {ICONS.Settings}
          </div>
          <div>
            <h2 className="text-3xl font-black text-white leading-tight">{t.settings}</h2>
            <p className="text-slate-500 font-medium tracking-tight">{t.globalPrefs}</p>
          </div>
        </div>

        <div className="bg-[#111621] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-8 space-y-10">
            {/* Language */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h4 className="text-lg font-bold text-white mb-1">{t.language}</h4>
                <p className="text-sm text-slate-500">{t.languageDesc}</p>
              </div>
              <div className="md:col-span-2 flex space-x-3">
                <button
                  onClick={() => setSettings({ ...settings, language: 'es' })}
                  className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${settings.language === 'es' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  Español
                </button>
                <button
                  onClick={() => setSettings({ ...settings, language: 'en' })}
                  className={`px-6 py-3 rounded-xl font-bold text-sm transition-all ${settings.language === 'en' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="h-px bg-slate-800" />

            {/* Scanning Paths */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h4 className="text-lg font-bold text-white mb-1">{t.scanningPaths}</h4>
                <p className="text-sm text-slate-500">{t.scanningPathsDesc}</p>
              </div>
              <div className="md:col-span-2 space-y-4">
                <div className="flex space-x-2">
                  <div className="flex-1 relative flex">
                    <input
                      type="text"
                      value={newScanPath}
                      onChange={(e) => setNewScanPath(e.target.value)}
                      placeholder={t.scanPathPlaceholder}
                      className="flex-1 bg-[#0b0e14] border border-slate-700 rounded-l-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-white"
                    />
                    <button
                      onClick={handlePickScanningPath}
                      title={t.pickFolder}
                      className="bg-[#1a1f2e] hover:bg-slate-700 border-y border-r border-slate-700 text-slate-400 hover:text-white px-3 transition-colors flex items-center justify-center rounded-r-xl"
                    >
                      {ICONS.Folder}
                    </button>
                  </div>
                  <button
                    onClick={addScanPath}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all active:scale-95"
                  >
                    {ICONS.Plus}
                  </button>
                </div>
                <div className="space-y-2">
                  {settings.scanningPaths.map((path, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-[#0b0e14] border border-slate-800 rounded-xl group hover:border-slate-600 transition-colors">
                      <div className="flex items-center space-x-3">
                        <span className="text-slate-600 group-hover:text-blue-500 transition-colors">{ICONS.HardDrive}</span>
                        <span className="text-sm font-mono text-slate-400 group-hover:text-slate-200 transition-colors">{path}</span>
                      </div>
                      <button
                        onClick={() => removeScanPath(path)}
                        className="p-2 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all"
                      >
                        {ICONS.Trash2}
                      </button>
                    </div>
                  ))}
                  {settings.scanningPaths.length === 0 && (
                    <div className="text-center py-10 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-800/10">
                      <p className="text-slate-600 text-sm">{t.noPaths}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-800" />

            {/* Engine Paths List */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h4 className="text-lg font-bold text-white mb-1">{t.enginePaths}</h4>
                <p className="text-sm text-slate-500">{t.enginePathsDesc}</p>
              </div>
              <div className="md:col-span-2 space-y-4">
                <div className="flex space-x-2">
                  <div className="flex-1 relative flex">
                    <input
                      type="text"
                      value={newEnginePath}
                      onChange={(e) => setNewEnginePath(e.target.value)}
                      placeholder={t.enginePathPlaceholder}
                      className="flex-1 bg-[#0b0e14] border border-slate-700 rounded-l-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none text-white"
                    />
                    <button
                      onClick={handlePickEnginePath}
                      title={t.pickFolder}
                      className="bg-[#1a1f2e] hover:bg-slate-700 border-y border-r border-slate-700 text-slate-400 hover:text-white px-3 transition-colors flex items-center justify-center rounded-r-xl"
                    >
                      {ICONS.Folder}
                    </button>
                  </div>
                  <button
                    onClick={addEnginePath}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all active:scale-95"
                  >
                    {ICONS.Plus}
                  </button>
                </div>
                <div className="space-y-2">
                  {settings.enginePaths.map((path, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-[#0b0e14] border border-slate-800 rounded-xl group hover:border-indigo-500/30 transition-colors">
                      <div className="flex items-center space-x-3 overflow-hidden">
                        <span className="text-slate-600 group-hover:text-indigo-500 transition-colors shrink-0">{ICONS.Play}</span>
                        <span className="text-sm font-mono text-slate-400 group-hover:text-slate-200 transition-colors truncate">{path}</span>
                      </div>
                      <button
                        onClick={() => removeEnginePath(path)}
                        className="p-2 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all shrink-0"
                      >
                        {ICONS.Trash2}
                      </button>
                    </div>
                  ))}
                  {settings.enginePaths.length === 0 && (
                    <div className="text-center py-10 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-800/10">
                      <p className="text-slate-600 text-sm">{t.noEngines}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Maintenance Section */}
      <section>
        <div className="flex items-center space-x-4 mb-8">
          <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-red-500 shadow-lg shadow-red-900/20">
            {ICONS.Trash2}
          </div>
          <div>
            <h2 className="text-3xl font-black text-white leading-tight">{t.maintenance}</h2>
            <p className="text-slate-500 font-medium tracking-tight">{t.maintenanceDesc}</p>
          </div>
        </div>

        <div className="bg-[#111621] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="p-6 bg-slate-800/20 border border-slate-800 rounded-2xl">
                <h5 className="text-white font-bold mb-2">{t.purgeMissing}</h5>
                <p className="text-sm text-slate-500 mb-6">{t.purgeDesc}</p>
                <button
                  onClick={async () => {
                    if (confirm(t.purgeConfirm)) {
                      const res = await ApiService.purgeMissingProjects();
                      alert(t.purgeResult.replace('{count}', res.purged.length));
                      window.location.reload();
                    }
                  }}
                  className="w-full py-3 bg-amber-600/10 hover:bg-amber-600/20 text-amber-500 border border-amber-600/30 rounded-xl font-bold text-sm transition-all"
                >
                  {t.purgeBtn}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-6 bg-slate-800/20 border border-slate-800 rounded-2xl">
                <h5 className="text-white font-bold mb-2">{t.cleanScan}</h5>
                <p className="text-sm text-slate-500 mb-6">{t.cleanScanDesc}</p>
                <button
                  onClick={async () => {
                    if (confirm(t.cleanScanConfirm)) {
                      await ApiService.scanFolders(settings.scanningPaths, true);
                      alert(t.cleanScanStarted);
                    }
                  }}
                  className="w-full py-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 border border-blue-600/30 rounded-xl font-bold text-sm transition-all"
                >
                  {t.cleanScanBtn}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-6 bg-red-900/10 border border-red-900/20 rounded-2xl">
                <h5 className="text-red-500 font-bold mb-2">{t.resetAll}</h5>
                <p className="text-sm text-slate-500 mb-6">{t.resetDesc}</p>
                <button
                  onClick={async () => {
                    if (confirm(t.resetConfirm)) {
                      await ApiService.clearProjects();
                      alert(t.resetResult);
                      window.location.reload();
                    }
                  }}
                  className="w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-red-900/20"
                >
                  {t.resetBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
