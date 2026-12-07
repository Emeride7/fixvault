export interface Solution {
  id: string;
  title: string;
  category: string;
  tags: string[];
  problem: string;
  solution: string;
  commands: string[];
  created_at: string;
  updated_at?: string;
}

export interface CategoryItem {
  label: string;
  color: string;
  isDefault?: boolean;
}

export interface SearchFilters {
  cat: string | null;
  tag: string | null;
  cmd: string | null;
  title: string | null;
  problem: string | null;
  free: string;
}

export type WorkspaceSection = 'vault' | 'stats' | 'guide';
export type LayoutMode = 'split' | 'grid';
export type SortOption = 'recent' | 'alpha' | 'commands';
export type ThemeMode = 'light' | 'dark';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
  undoAction?: () => void;
}
