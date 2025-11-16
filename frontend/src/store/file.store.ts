import { create } from 'zustand';
import { FileItem, BreadcrumbItem } from '@/types/file';
import { reorderItems as reorderItemsApi } from '@/lib/api/files';
import { 
  getFiles, 
  createFolder, 
  uploadFile, 
  deleteItem, 
  renameItem, 
  searchFiles,
  cloneItem,
  updateVisibility 
} from '@/lib/api/files';

interface FileState {
  files: FileItem[];
  folders: FileItem[];
  currentFolderId: string | null;
  breadcrumbs: BreadcrumbItem[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  isSearching: boolean;
  
  fetchFiles: (folderId?: string | null) => Promise<void>;
  uploadFile: (file: File, parentId?: string | null) => Promise<void>;
  createFolder: (name: string, parentId?: string | null) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  renameItem: (id: string, name: string) => Promise<void>;
  cloneItem: (id: string) => Promise<void>;
  toggleVisibility: (id: string, isPublic: boolean) => Promise<void>;
  setCurrentFolder: (folderId: string | null, folderName?: string) => void;
  searchItems: (query: string) => Promise<void>;
  clearSearch: () => void;
  clearError: () => void;
  reorderItems: (itemIds: string[]) => Promise<void>;

}

export const useFileStore = create<FileState>((set, get) => ({
  files: [],
  folders: [],
  currentFolderId: null,
  breadcrumbs: [{ id: null, name: 'Home' }],
  isLoading: false,
  error: null,
  searchQuery: '',
  isSearching: false,

  fetchFiles: async (folderId = null) => {
    set({ isLoading: true, error: null });
    try {
      const response = await getFiles(folderId);
      const items = response.data;
      
      const folders = items.filter(item => item.type === 'folder');
      const files = items.filter(item => item.type === 'file');
      
      set({ folders, files, isLoading: false, currentFolderId: folderId });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to fetch files',
        isLoading: false 
      });
    }
  },

  uploadFile: async (file: File, parentId = null) => {
    set({ isLoading: true, error: null });
    try {
      await uploadFile(file, parentId);
      await get().fetchFiles(get().currentFolderId);
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to upload file',
        isLoading: false 
      });
      throw error;
    }
  },

  createFolder: async (name: string, parentId = null) => {
    set({ isLoading: true, error: null });
    try {
      await createFolder(name, parentId);
      await get().fetchFiles(get().currentFolderId);
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to create folder',
        isLoading: false 
      });
      throw error;
    }
  },

  deleteItem: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await deleteItem(id);
      
      const { isSearching, searchQuery, currentFolderId } = get();
      if (isSearching && searchQuery) {
        await get().searchItems(searchQuery);
      } else {
        await get().fetchFiles(currentFolderId);
      }
      
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to delete item',
        isLoading: false 
      });
      throw error;
    }
  },

  renameItem: async (id: string, name: string) => {
    set({ isLoading: true, error: null });
    try {
      await renameItem(id, name);
      
      const { isSearching, searchQuery, currentFolderId } = get();
      if (isSearching && searchQuery) {
        await get().searchItems(searchQuery);
      } else {
        await get().fetchFiles(currentFolderId);
      }
      
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to rename item',
        isLoading: false 
      });
      throw error;
    }
  },

  cloneItem: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await cloneItem(id);
      
      const { isSearching, searchQuery, currentFolderId } = get();
      if (isSearching && searchQuery) {
        await get().searchItems(searchQuery);
      } else {
        await get().fetchFiles(currentFolderId);
      }
      
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to clone item',
        isLoading: false 
      });
      throw error;
    }
  },

  toggleVisibility: async (id: string, isPublic: boolean) => {
    set({ isLoading: true, error: null });
    try {
      await updateVisibility(id, isPublic);
      
      const { isSearching, searchQuery, currentFolderId } = get();
      if (isSearching && searchQuery) {
        await get().searchItems(searchQuery);
      } else {
        await get().fetchFiles(currentFolderId);
      }
      
      set({ isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Failed to update visibility',
        isLoading: false 
      });
      throw error;
    }
  },

  setCurrentFolder: (folderId: string | null, folderName?: string) => {
    const currentBreadcrumbs = get().breadcrumbs;
    
    if (folderId === null) {
      set({ breadcrumbs: [{ id: null, name: 'Home' }] });
      get().fetchFiles(null);
      return;
    }

    const breadcrumbIndex = currentBreadcrumbs.findIndex(b => b.id === folderId);
    
    if (breadcrumbIndex !== -1) {
      set({ breadcrumbs: currentBreadcrumbs.slice(0, breadcrumbIndex + 1) });
    } else {
      set({ 
        breadcrumbs: [...currentBreadcrumbs, { id: folderId, name: folderName || 'Folder' }]
      });
    }
    
    get().fetchFiles(folderId);
  },

  searchItems: async (query: string) => {
    if (!query.trim()) {
      get().clearSearch();
      return;
    }

    set({ isLoading: true, error: null, searchQuery: query, isSearching: true });
    try {
      const response = await searchFiles(query);
      const items = response.data;
      
      const folders = items.filter(item => item.type === 'folder');
      const files = items.filter(item => item.type === 'file');
      
      set({ folders, files, isLoading: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Search failed',
        isLoading: false 
      });
    }
  },

  reorderItems: async (itemIds: string[]) => {
  try {
    await reorderItemsApi(itemIds);
    // Refresh current folder
    await get().fetchFiles(get().currentFolderId);
  } catch (error: any) {
    set({ 
      error: error.response?.data?.message || 'Failed to reorder items',
    });
    throw error;
  }
},

  clearSearch: () => {
    set({ searchQuery: '', isSearching: false });
    get().fetchFiles(get().currentFolderId);
  },

  clearError: () => set({ error: null }),
}));