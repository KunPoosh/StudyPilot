export interface QuestionOption {
  label: string;
  content: string;
}

export type QuestionType = 'single_choice' | 'multiple_choice' | 'fill_blank' | 'short_answer';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionStatus = 'published' | 'draft' | 'archived';

export interface Question {
  id: number;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  stem: string;
  options?: QuestionOption[] | null;
  answer: string;
  explanation?: string;
  courseName?: string;
  category?: string;
  tags?: string[];
  status?: QuestionStatus;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  extra?: Record<string, unknown>;
}

export interface QuestionCreateDTO {
  type: string;
  stem: string;
  answer: string;
  difficulty?: string;
  options?: QuestionOption[];
  explanation?: string;
  courseName?: string;
  category?: string;
  tags?: string[];
  createdBy?: number;
}

export interface QuestionUpdateDTO {
  type?: string;
  stem?: string;
  answer?: string;
  difficulty?: string;
  options?: QuestionOption[];
  explanation?: string;
  courseName?: string;
  category?: string;
  tags?: string[];
  status?: string;
}

export const QUESTION_TYPE_MAP: Record<QuestionType, string> = {
  single_choice: '单选题',
  multiple_choice: '多选题',
  fill_blank: '填空题',
  short_answer: '简答题',
};

export const QUESTION_DIFFICULTY_MAP: Record<QuestionDifficulty, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

export const QUESTION_STATUS_MAP: Record<QuestionStatus, string> = {
  published: '已发布',
  draft: '草稿',
  archived: '已归档',
};
