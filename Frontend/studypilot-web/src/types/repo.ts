export type FileNodeType = 'folder' | 'file';

export interface FileNodeView {
  id: number;
  parentId?: number | null;
  name: string;
  nodeType: FileNodeType;
  contentType?: string;
  sizeBytes?: number;
  depth?: number;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BreadcrumbItem {
  id: number | null;
  name: string;
}

export interface FolderCreateDTO {
  parentId?: number | null;
  name: string;
}
