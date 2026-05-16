export interface CommunityPost {
  id: number;
  userId?: number;
  title: string;
  content?: string;
  contentType?: string;
  summary?: string;
  tags?: string[];
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  isPinned?: boolean;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  extra?: Record<string, unknown>;
}

export interface CommunityPostCreateDTO {
  userId: number;
  title: string;
  content: string;
  contentType?: string;
  summary?: string;
  tags?: string[];
}

export interface CommunityPostUpdateDTO {
  title?: string;
  content?: string;
  contentType?: string;
  summary?: string;
  tags?: string[];
  isPinned?: boolean;
  status?: string;
}

export interface CommunityComment {
  id: number;
  postId?: number;
  userId?: number;
  parentId?: number;
  replyToUserId?: number;
  content?: string;
  status?: string;
  likeCount?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  extra?: Record<string, unknown>;
}

export interface CommunityCommentCreateDTO {
  postId: number;
  userId: number;
  content: string;
  parentId?: number;
  replyToUserId?: number;
}

export interface CommunityCommentUpdateDTO {
  content?: string;
  status?: string;
}
