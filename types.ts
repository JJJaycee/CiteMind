export enum LoadingState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface AnalysisResult {
  markdown: string;
  timestamp: string;
  fileName: string;
}

export interface AnalysisMetrics {
  relevance: number;
  clarity: number;
  innovation: number;
  methodology: number;
}