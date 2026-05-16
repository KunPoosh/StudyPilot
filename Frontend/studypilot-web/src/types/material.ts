export interface CourseMaterial {
  id: number;
  title: string;
  summary?: string;
  courseName?: string;
  category?: string;
  sourceType?: string;
  sourceUrl?: string;
  content?: string;
  tags?: string[];
  status?: string;
  createdBy?: number;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  extra?: Record<string, unknown>;
}

export interface CourseMaterialCreateDTO {
  title: string;
  content: string;
  summary?: string;
  courseName?: string;
  category?: string;
  sourceType?: string;
  sourceUrl?: string;
  tags?: string[];
  createdBy?: number;
}

export interface CourseMaterialUpdateDTO {
  title?: string;
  summary?: string;
  courseName?: string;
  category?: string;
  sourceType?: string;
  sourceUrl?: string;
  content?: string;
  tags?: string[];
  status?: string;
}
