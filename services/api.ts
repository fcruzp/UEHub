
import { UEProject, User, AppSettings, ProjectStatus } from '../types';

/**
 * Since this is a self-contained demonstration, we use a mock service.
 * In a real scenario, this would call the Python backend at http://localhost:5000
 */

const MOCK_PROJECTS: UEProject[] = [
  {
    id: '1',
    name: 'Cyberpunk City',
    path: 'D:/Projects/Unreal/CyberpunkCity',
    uprojectData: {
      FileVersion: 3,
      EngineAssociation: '5.4',
      Category: 'Game',
      Description: 'A futuristic city exploration game.',
      Plugins: [{ Name: 'CommonUI', Enabled: true }, { Name: 'EnhancedInput', Enabled: true }]
    },
    thumbnail: 'https://picsum.photos/seed/cyber/800/450',
    genre: 'Action RPG',
    customMetadata: {
      status: ProjectStatus.IN_PROGRESS,
      tags: ['Sci-Fi', 'Night', 'Neon'],
      version: '0.1.2',
      lastOpened: '2024-05-20',
      assets: ['StarterContent', 'Megascans', 'UI_Icons', 'ModularBuildings']
    },
    tasks: [
      { id: 't1', title: 'Fix lighting in alleyways', description: 'Lightmass issue in sector 4', status: 'doing', progress: 45, createdAt: '2024-05-18' }
    ]
  },
  {
    id: '2',
    name: 'Forest Quest',
    path: 'C:/Users/Admin/Documents/UnrealProjects/ForestQuest',
    uprojectData: {
      FileVersion: 3,
      EngineAssociation: '5.3',
      Category: 'Nature',
      Description: 'Procedural forest generator demo.',
      Plugins: [{ Name: 'PCG', Enabled: true }]
    },
    thumbnail: 'https://picsum.photos/seed/forest/800/450',
    genre: 'Adventure',
    customMetadata: {
      status: ProjectStatus.PLANNING,
      tags: ['Nature', 'OpenWorld'],
      version: '0.0.5',
      lastOpened: '2024-05-19',
      assets: ['Forest_Pack', 'Rivers_v2']
    },
    tasks: []
  }
];

const API_BASE = 'http://localhost:5000/api';

export const ApiService = {
  getProjects: async (): Promise<UEProject[]> => {
    const response = await fetch(`${API_BASE}/projects`);
    if (!response.ok) throw new Error('Failed to fetch projects');
    return response.json();
  },

  scanFolders: async (paths: string[], clearFirst: boolean = false): Promise<void> => {
    const response = await fetch(`${API_BASE}/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paths, clear_first: clearFirst })
    });
    if (!response.ok) throw new Error('Failed to start scan');
  },

  clearProjects: async (): Promise<void> => {
    const response = await fetch(`${API_BASE}/projects`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to clear projects');
  },

  purgeMissingProjects: async (): Promise<{ status: string, purged: string[] }> => {
    const response = await fetch(`${API_BASE}/projects/purge`, {
      method: 'POST'
    });
    if (!response.ok) throw new Error('Failed to purge missing projects');
    return response.json();
  },

  getScanLogs: async (): Promise<{ logs: string[], is_completed: boolean }> => {
    const response = await fetch(`${API_BASE}/scan/logs`);
    if (!response.ok) throw new Error('Failed to fetch scan logs');
    return response.json();
  },

  updateProject: async (project: UEProject): Promise<void> => {
    const response = await fetch(`${API_BASE}/projects/${project.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project)
    });
    if (!response.ok) throw new Error('Failed to update project metadata');
  },

  launchEditor: async (path: string, enginePath?: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/launch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project_path: path, engine_path: enginePath })
    });
    if (!response.ok) throw new Error('Failed to launch editor');
  },

  pickDirectory: async (): Promise<string | null> => {
    // In a future phase, we could implement a system-native folder picker
    // For now, we manually return a path or use a prompt
    const path = prompt("Introduce la ruta absoluta del folder a escanear:");
    return path;
  },

  getSettings: async (): Promise<any> => {
    const response = await fetch(`${API_BASE}/settings`);
    if (!response.ok) return {};
    return response.json();
  },

  saveSettings: async (key: string, value: any): Promise<void> => {
    await fetch(`${API_BASE}/settings/${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(value)
    });
  },

  getUsers: async (): Promise<User[]> => {
    const response = await fetch(`${API_BASE}/users`);
    if (!response.ok) return [];
    return response.json();
  },

  saveUser: async (userData: any): Promise<void> => {
    await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
  },

  openExternal: async (path: string): Promise<void> => {
    const response = await fetch(`${API_BASE}/open-external`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path })
    });
    if (!response.ok) throw new Error('Failed to open file externally');
  }
};
