
export enum ProjectStatus {
  PLANNING = 'Planning',
  IN_PROGRESS = 'In Progress',
  POLISHING = 'Polishing',
  RELEASED = 'Released',
  ON_HOLD = 'On Hold'
}

export interface UEPlugin {
  Name: string;
  Enabled: boolean;
  MarketplaceURL?: string;
}

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'doing' | 'done';
  progress: number;
  assignedTo?: string;
  image?: string;
  createdAt: string;
}

export interface UEProject {
  id: string;
  name: string;
  path: string;
  uprojectData: {
    FileVersion: number;
    EngineAssociation: string;
    Category?: string;
    Description?: string;
    Plugins: UEPlugin[];
  };
  thumbnail: string;
  genre: string;
  customMetadata: {
    status: ProjectStatus;
    tags: string[];
    version: string;
    lastOpened: string;
    assets: string[]; // Content folder scanning
  };
  tasks: ProjectTask[];
}

export interface AppSettings {
  language: 'es' | 'en';
  enginePaths: string[];
  scanningPaths: string[];
  theme: 'dark' | 'light';
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: 'admin' | 'developer' | 'guest';
  avatar: string;
}
