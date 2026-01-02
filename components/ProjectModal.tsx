
import React, { useState } from 'react';
import { UEProject, ProjectStatus, ProjectTask } from '../types';
import { I18N, ICONS } from '../constants';
import { ApiService } from '../services/api';

interface ProjectModalProps {
  project: UEProject;
  language: 'es' | 'en';
  onClose: () => void;
  onUpdate: (project: UEProject) => void;
  onLaunch: (project: UEProject) => Promise<void>;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ project, language, onClose, onUpdate, onLaunch }) => {
  const t = I18N[language];
  const [activeTab, setActiveTab] = useState<'info' | 'tasks' | 'advanced'>('info');
  const [editedProject, setEditedProject] = useState<UEProject>({ ...project });
  const [isLaunching, setIsLaunching] = useState(false);

  const handleLaunchClick = async () => {
    setIsLaunching(true);
    try {
      await onLaunch(project);
    } finally {
      setTimeout(() => setIsLaunching(false), 3000);
    }
  };

  const handleSave = () => {
    onUpdate(editedProject);
    onClose();
  };

  const addTask = () => {
    const newTask: ProjectTask = {
      id: Math.random().toString(36).substr(2, 9),
      title: t.newTask,
      description: '',
      status: 'todo',
      progress: 0,
      createdAt: new Date().toISOString()
    };
    setEditedProject({ ...editedProject, tasks: [...editedProject.tasks, newTask] });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111621] border border-slate-800 w-full max-w-5xl h-[85vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-xl font-bold">
              {project.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white leading-tight">{project.name}</h2>
              <p className="text-slate-500 text-sm font-medium">{project.path}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
            ✕
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-slate-800 px-6">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-4 py-3 text-sm font-semibold transition-all border-b-2 ${activeTab === 'info' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
          >
            {t.generalInfo}
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-4 py-3 text-sm font-semibold transition-all border-b-2 ${activeTab === 'tasks' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
          >
            {t.taskManagement} ({project.tasks.length})
          </button>
          <button
            onClick={() => setActiveTab('advanced')}
            className={`px-4 py-3 text-sm font-semibold transition-all border-b-2 ${activeTab === 'advanced' ? 'border-blue-500 text-blue-500' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
          >
            {t.uprojectAdvanced}
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'info' && (
            <div className="grid grid-cols-3 gap-8">
              <div className="col-span-2 space-y-8">
                <section>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{t.description}</label>
                  <textarea
                    value={editedProject.uprojectData.Description}
                    onChange={(e) => setEditedProject({
                      ...editedProject,
                      uprojectData: { ...editedProject.uprojectData, Description: e.target.value }
                    })}
                    className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none h-32"
                  />
                </section>

                <div className="grid grid-cols-2 gap-6">
                  <section>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{t.status}</label>
                    <select
                      value={editedProject.customMetadata.status}
                      onChange={(e) => setEditedProject({
                        ...editedProject,
                        customMetadata: { ...editedProject.customMetadata, status: e.target.value as ProjectStatus }
                      })}
                      className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500"
                    >
                      {Object.values(ProjectStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </section>
                  <section>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{t.genre}</label>
                    <input
                      type="text"
                      value={editedProject.genre}
                      onChange={(e) => setEditedProject({ ...editedProject, genre: e.target.value })}
                      className="w-full bg-[#0b0e14] border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </section>
                </div>

                <section>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{t.assets} (Content/)</label>
                  <div className="flex flex-wrap gap-2">
                    {project.customMetadata.assets.map((asset, i) => (
                      <span key={i} className="px-3 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-medium text-slate-300">
                        {asset}
                      </span>
                    ))}
                    {project.customMetadata.assets.length === 0 && <span className="text-slate-600 italic text-sm">{t.noAssets}</span>}
                  </div>
                </section>
              </div>

              <div className="space-y-6">
                <div className="bg-[#0b0e14] rounded-2xl p-6 border border-slate-700 shadow-inner">
                  <h4 className="text-sm font-bold text-white mb-4 flex items-center">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                    {t.engineVersion}
                  </h4>
                  <div className="text-3xl font-black text-blue-500 mb-2">
                    {project.uprojectData.EngineAssociation}
                  </div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                    {t.unrealEngineCore}
                  </p>

                  <button
                    onClick={handleLaunchClick}
                    disabled={isLaunching}
                    className={`mt-4 w-full flex items-center justify-center space-x-2 py-3 rounded-xl text-sm font-bold transition-all relative overflow-hidden ${isLaunching
                      ? 'bg-blue-500 text-white cursor-default ring-4 ring-blue-500/20'
                      : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40'
                      }`}
                  >
                    {isLaunching ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                        <span>{t.launching}</span>
                      </>
                    ) : (
                      <>
                        {ICONS.Play}
                        <span>{t.launch} Editor</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-[#0b0e14] rounded-2xl p-6 border border-slate-700">
                  <h4 className="text-sm font-bold text-white mb-4">{t.plugins} ({project.uprojectData.Plugins.length})</h4>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {project.uprojectData.Plugins.map((plugin, i) => (
                      <div key={i} className="flex items-center justify-between text-xs p-2 bg-slate-800/50 rounded-lg">
                        <span className="font-medium truncate mr-2">{plugin.Name}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${plugin.Enabled ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                          {plugin.Enabled ? 'ON' : 'OFF'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">{t.projectRoadmap}</h3>
                <button
                  onClick={addTask}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center space-x-2 transition-all shadow-lg shadow-blue-900/40"
                >
                  {ICONS.Plus}
                  <span>{t.newTask}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {editedProject.tasks.map((task) => (
                  <div key={task.id} className="bg-[#0b0e14] border border-slate-700 rounded-xl p-5 hover:border-slate-500 transition-all flex flex-col">
                    <div className="flex justify-between items-start mb-3">
                      <input
                        className="bg-transparent text-lg font-bold text-white focus:outline-none border-b border-transparent focus:border-blue-500 w-full"
                        value={task.title}
                        onChange={(e) => {
                          const newTasks = editedProject.tasks.map(t => t.id === task.id ? { ...t, title: e.target.value } : t);
                          setEditedProject({ ...editedProject, tasks: newTasks });
                        }}
                      />
                      <button
                        onClick={() => {
                          const newTasks = editedProject.tasks.filter(t => t.id !== task.id);
                          setEditedProject({ ...editedProject, tasks: newTasks });
                        }}
                        className="text-slate-600 hover:text-red-400 transition-colors ml-2"
                      >
                        {ICONS.Trash2}
                      </button>
                    </div>
                    <textarea
                      className="bg-transparent text-sm text-slate-400 focus:outline-none w-full h-16 resize-none mb-4"
                      placeholder={t.taskDescPlaceholder}
                      value={task.description}
                      onChange={(e) => {
                        const newTasks = editedProject.tasks.map(t => t.id === task.id ? { ...t, description: e.target.value } : t);
                        setEditedProject({ ...editedProject, tasks: newTasks });
                      }}
                    />
                    <div className="mt-auto">
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                        <span>{t.progress}</span>
                        <span>{task.progress}%</span>
                      </div>
                      <input
                        type="range"
                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        value={task.progress}
                        onChange={(e) => {
                          const newTasks = editedProject.tasks.map(t => t.id === task.id ? { ...t, progress: parseInt(e.target.value) } : t);
                          setEditedProject({ ...editedProject, tasks: newTasks });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'advanced' && (
            <div className="space-y-6">
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl flex items-start space-x-4">
                <div className="text-yellow-500 mt-1">{ICONS.AlertCircle}</div>
                <div>
                  <h4 className="text-yellow-500 font-bold text-sm">{t.warning.split(':')[0]}</h4>
                  <p className="text-xs text-yellow-500/80 leading-relaxed mt-1">{t.warning}</p>
                </div>
              </div>

              <section>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-3">{t.rawJson}</label>
                <div className="bg-[#0b0e14] border border-slate-700 rounded-xl p-4 font-mono text-xs text-blue-400 overflow-x-auto">
                  <pre>{JSON.stringify(editedProject.uprojectData, null, 2)}</pre>
                </div>
              </section>

              <button
                onClick={() => ApiService.openExternal(project.path)}
                className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-bold border border-slate-700 transition-all"
              >
                {ICONS.ExternalLink}
                <span>{t.openNotepad}</span>
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-slate-800 flex justify-end space-x-3 bg-[#111621]">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-2 rounded-xl text-sm font-bold shadow-lg shadow-blue-900/40 transition-all"
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;
