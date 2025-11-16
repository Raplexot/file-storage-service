import { api } from "./axios";
import { FileItem } from "@/types/file";

export const getFiles = (folderId?: string | null) => {
  return api.get<FileItem[]>("/files", { 
    params: folderId ? { folderId } : {} 
  });
};

export const uploadFile = (file: File, parentId?: string | null) => {
  const formData = new FormData();
  formData.append("file", file);
  if (parentId) {
    formData.append("parentId", parentId);
  }
  
  return api.post<FileItem>("/files/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const createFolder = (name: string, parentId?: string | null) => {
  return api.post<FileItem>("/files/folder", { name, parentId });
};

export const deleteItem = (id: string) => {
  return api.delete(`/files/${id}`);
};

export const renameItem = (id: string, name: string) => {
  return api.patch<FileItem>(`/files/${id}`, { name });
};

export const updateVisibility = (id: string, isPublic: boolean) => {
  return api.patch<FileItem>(`/files/${id}`, { isPublic });
};

export const cloneItem = (id: string) => {
  return api.post<FileItem>(`/files/${id}/clone`);
};

export const searchFiles = (query: string, folderId?: string | null) => {
  return api.get<FileItem[]>("/files/search", {
    params: { query, folderId }
  });
};

export const downloadFile = (id: string) => {
  return api.get(`/files/${id}/download`, {
    responseType: 'blob',
  });
};

export const getFileUrl = (id: string) => {
  const baseURL = api.defaults.baseURL;
  return `${baseURL}/files/${id}/download`;
};

export const reorderItems = (itemIds: string[]) => {
  return api.post("/files/reorder", { itemIds });
};