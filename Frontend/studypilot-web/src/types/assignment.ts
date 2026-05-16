export type AssignmentStatus = 'draft' | 'published' | 'closed';
export type SubmissionStatus = 'in_progress' | 'submitted' | 'graded';

export const ASSIGNMENT_STATUS_MAP: Record<AssignmentStatus, string> = {
  draft: '草稿',
  published: '已发布',
  closed: '已结束',
};

export const SUBMISSION_STATUS_MAP: Record<SubmissionStatus, string> = {
  in_progress: '进行中',
  submitted: '已提交',
  graded: '已批改',
};

export interface Assignment {
  id: number;
  title: string;
  description?: string;
  courseId?: number;
  courseName?: string;
  questionIds?: number[];
  startTime?: string;
  deadline?: string;
  totalScore?: number;
  status?: AssignmentStatus;
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string;
  extra?: Record<string, unknown>;
}

export interface AssignmentCreateDTO {
  title: string;
  description?: string;
  courseId?: number;
  courseName?: string;
  questionIds?: number[];
  startTime?: string;
  deadline?: string;
  totalScore?: number;
  createdBy?: number;
}

export interface SubmissionAnswer {
  questionId: number;
  answer: string;
  score?: number;
  correct?: boolean;
}

export interface AssignmentSubmission {
  id: number;
  assignmentId: number;
  userId: number;
  answers?: SubmissionAnswer[];
  totalScore?: number;
  status?: SubmissionStatus;
  submittedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  extra?: Record<string, unknown>;
}

export interface AssignmentSubmissionCreateDTO {
  assignmentId: number;
  userId: number;
  answers?: SubmissionAnswer[];
}

export interface AssignmentSubmissionUpdateDTO {
  answers?: SubmissionAnswer[];
  totalScore?: number;
  status?: string;
  submittedAt?: string;
}
