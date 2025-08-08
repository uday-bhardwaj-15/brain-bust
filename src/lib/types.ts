// Question Types
export type QuestionType = 'categorize' | 'cloze' | 'comprehension';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  title: string;
  description?: string;
  image?: string;
  required: boolean;
  points: number;
}

export interface CategorizeQuestion extends BaseQuestion {
  type: 'categorize';
  categories: string[];
  items: string[];
  correctMapping: Record<string, string>; // item -> category
}

export interface ClozeQuestion extends BaseQuestion {
  type: 'cloze';
  passage: string;
  blanks: {
    id: string;
    options: string[];
    correctAnswer: string;
  }[];
}

export interface ComprehensionQuestion extends BaseQuestion {
  type: 'comprehension';
  comprehensionText: string;
  questions: {
    id: string;
    question: string;
    type: 'mcq' | 'text';
    options?: string[];
    correctAnswer: string;
  }[];
}

export type Question = CategorizeQuestion | ClozeQuestion | ComprehensionQuestion;

// Form Types
export interface FormSettings {
  isPublic: boolean;
  allowMultipleSubmissions: boolean;
  showResults: boolean;
  timeLimit?: number; // in minutes
}

export interface Form {
  _id?: string;
  title: string;
  description?: string;
  headerImage?: string;
  questions: Question[];
  settings: FormSettings;
  createdBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Response Types
export interface FormAnswer {
  questionId: string;
  answer: any; // string | string[] | Record<string, string> depending on question type
}

export interface FormResponse {
  _id?: string;
  formId: string;
  submittedBy?: string;
  answers: FormAnswer[];
  score?: number;
  timeSpent?: number;
  submittedAt?: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: any;
}

export interface CreateFormRequest {
  title: string;
  description?: string;
  headerImage?: string;
  questions: Question[];
  settings: FormSettings;
}

export interface UpdateFormRequest extends Partial<CreateFormRequest> {
  id: string;
}

export interface SubmitResponseRequest {
  formId: string;
  answers: FormAnswer[];
  submittedBy?: string;
  timeSpent?: number;
}
