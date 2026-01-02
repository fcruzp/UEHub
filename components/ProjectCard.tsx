
import React from 'react';
import { UEProject, ProjectStatus } from '../types';
import { I18N, ICONS } from '../constants';

interface ProjectCardProps {
  project: UEProject;
  language: 'es' | 'en';
  onLaunch: (project: UEProject) => Promise<void>;
  onClick: (project: UEProject) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, language, onLaunch, onClick }) => {
  const t = I18N[language];
  const [isLaunching, setIsLaunching] = React.useState(false);

  const handleLaunchClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLaunching(true);
    try {
      await onLaunch(project);
    } finally {
      // Keep state for 3 seconds for visual feedback
      setTimeout(() => setIsLaunching(false), 3000);
    }
  };

  const getStatusColor = (status: ProjectStatus) => {
    switch (status) {
      case ProjectStatus.IN_PROGRESS: return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case ProjectStatus.PLANNING: return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case ProjectStatus.POLISHING: return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case ProjectStatus.RELEASED: return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `Working on my Unreal Engine project: ${project.name}!`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div
      onClick={() => onClick(project)}
      className="group bg-[#111621] border border-slate-800 rounded-xl overflow-hidden hover:border-blue-500/50 transition-all duration-300 cursor-pointer flex flex-col"
    >
      <div className="relative aspect-video overflow-hidden bg-slate-900">
        <img
          src={project.thumbnail}
          alt={project.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 flex space-x-2">
          <span className="px-2 py-1 rounded bg-black/60 backdrop-blur-md text-[10px] font-bold text-white border border-white/10 uppercase">
            UE {project.uprojectData.EngineAssociation}
          </span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#111621] via-transparent to-transparent opacity-60" />
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-white truncate">{project.name}</h3>
          <button
            onClick={handleShare}
            className="p-1.5 rounded-lg bg-slate-800/50 text-slate-400 hover:text-white hover:bg-blue-600 transition-all"
            title={t.share}
          >
            {ICONS.Share2}
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-4 line-clamp-2 italic h-8">
          {project.uprojectData.Description || "No description provided."}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusColor(project.customMetadata.status)}`}>
            {project.customMetadata.status}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
            {project.genre}
          </span>
        </div>

        <div className="mt-auto space-y-3">
          <div className="flex items-center text-[11px] text-slate-500">
            {ICONS.FolderTree}
            <span className="ml-2 truncate max-w-[200px]">{project.path}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleLaunchClick}
              disabled={isLaunching}
              className={`flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-bold transition-all relative overflow-hidden ${isLaunching
                ? 'bg-blue-500 text-white cursor-default ring-4 ring-blue-500/30'
                : 'bg-slate-800 hover:bg-blue-600 text-white'
                }`}
            >
              {isLaunching ? (
                <>
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  <span>{t.opening}</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
                </>
              ) : (
                <>
                  {ICONS.Play}
                  <span>{t.launch}</span>
                </>
              )}
            </button>
            <button className="flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-lg text-xs font-bold transition-all border border-slate-700">
              {ICONS.Edit}
              <span>{t.details}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
