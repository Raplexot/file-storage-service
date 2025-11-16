import { renderHook, act } from '@testing-library/react';
import { useFileStore } from '../file.store';
import * as api from '@/lib/api/files';

jest.mock('@/lib/api/files');

describe('File Store', () => {
  beforeEach(() => {
    useFileStore.setState({
      files: [],
      folders: [],
      currentFolderId: null,
      breadcrumbs: [{ id: null, name: 'Home' }],
      isLoading: false,
      error: null,
      searchQuery: '',
      isSearching: false,
    });
    jest.clearAllMocks();
  });

  describe('fetchFiles', () => {
    it('should fetch files successfully', async () => {
      const mockFiles = [
        { id: '1', name: 'file.txt', type: 'file' },
        { id: '2', name: 'folder', type: 'folder' },
      ];

      (api.getFiles as jest.Mock).mockResolvedValue({ data: mockFiles });

      const { result } = renderHook(() => useFileStore());

      await act(async () => {
        await result.current.fetchFiles();
      });

      expect(result.current.files).toEqual([mockFiles[0]]);
      expect(result.current.folders).toEqual([mockFiles[1]]);
      expect(result.current.isLoading).toBe(false);
    });

    it('should handle fetch error', async () => {
      (api.getFiles as jest.Mock).mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useFileStore());

      await act(async () => {
        await result.current.fetchFiles();
      });

      expect(result.current.error).toBeTruthy();
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('createFolder', () => {
    it('should create folder successfully', async () => {
      const mockFolder = { id: '3', name: 'New Folder', type: 'folder' };
      
      (api.createFolder as jest.Mock).mockResolvedValue({ data: mockFolder });
      (api.getFiles as jest.Mock).mockResolvedValue({ data: [mockFolder] });

      const { result } = renderHook(() => useFileStore());

      await act(async () => {
        await result.current.createFolder('New Folder');
      });

      expect(api.createFolder).toHaveBeenCalledWith('New Folder', null);
    });
  });

  describe('searchItems', () => {
    it('should search files and set search state', async () => {
      const mockResults = [{ id: '1', name: 'test.txt', type: 'file' }];
      
      (api.searchFiles as jest.Mock).mockResolvedValue({ data: mockResults });

      const { result } = renderHook(() => useFileStore());

      await act(async () => {
        await result.current.searchItems('test');
      });

      expect(result.current.isSearching).toBe(true);
      expect(result.current.searchQuery).toBe('test');
      expect(result.current.files).toEqual(mockResults);
    });

    it('should clear search when query is empty', async () => {
      const { result } = renderHook(() => useFileStore());

      await act(async () => {
        await result.current.searchItems('');
      });

      expect(result.current.isSearching).toBe(false);
    });
  });

  describe('setCurrentFolder', () => {
    it('should update breadcrumbs when navigating to folder', async () => {
      (api.getFiles as jest.Mock).mockResolvedValue({ data: [] });

      const { result } = renderHook(() => useFileStore());

      await act(async () => {
        result.current.setCurrentFolder('folder1', 'My Folder');
      });

      expect(result.current.breadcrumbs).toEqual([
        { id: null, name: 'Home' },
        { id: 'folder1', name: 'My Folder' },
      ]);
    });

    it('should reset breadcrumbs when going home', async () => {
      (api.getFiles as jest.Mock).mockResolvedValue({ data: [] });

      const { result } = renderHook(() => useFileStore());

      // First navigate to a folder
      await act(async () => {
        result.current.setCurrentFolder('folder1', 'My Folder');
      });

      // Then go home
      await act(async () => {
        result.current.setCurrentFolder(null);
      });

      expect(result.current.breadcrumbs).toEqual([{ id: null, name: 'Home' }]);
    });
  });
});