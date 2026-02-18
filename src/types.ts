
export type Phase = 'upload' | 'generation' | 'evaluation' | 'analysis' | 'result' | 'history';

export type SectionStatus = 'pending' | 'generating' | 'completed' | 'error' | 'discarded';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'edited';

export interface AgentEvaluation {
  score: number;
  suggestions: string[];
}

export interface Section {
  id: string;
  number: number;
  title: string;
  content: string;
  status: SectionStatus;
  approvalStatus: ApprovalStatus;
  provider: string;
  model: string;
  evaluation?: AgentEvaluation;
  rating?: number;
  isManual?: boolean;
  progress?: number;
}

export interface ReferenceDocument {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'processing' | 'ready' | 'error';
  chunks?: number;
}

export interface SessionVersion {
  id: string;
  timestamp: string;
  avgScore: number;
  sectionsCount: number;
  status: string;
  providers: string[];
}
