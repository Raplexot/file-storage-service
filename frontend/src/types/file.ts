export interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size?: number;
  isPublic:boolean;
  mimeType?: string;
  parentId: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface BreadcrumbItem {
  id: string | null;
  name: string;
}