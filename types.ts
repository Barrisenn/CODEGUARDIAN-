export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isError?: boolean;
  images?: string[]; // Base64 strings
  analysisData?: AnalysisMetrics; // Structure for the dashboard
}

export type LoadingState = 'idle' | 'loading' | 'streaming';

export interface RoadmapItem {
  priority: 'Urgent' | 'High' | 'Medium';
  action: string;
  effort: string;
  impact: string;
}

export interface MiniCourse {
  title: string;
  description: string;
  topic: string; // e.g., "React Hooks", "Security", "Clean Code"
}

export interface AnalysisMetrics {
  techDebtScore: number; // 0-100
  securityRisk: 'Low' | 'Medium' | 'High' | 'Critical';
  maintainability: number; // 0-100
  criticalIssues: string[];
  keyStrengths: string[];
  seniorInsight?: string;
  roadmap?: RoadmapItem[];
  miniCourse?: MiniCourse;
}

export type ChatMode = 'correction' | 'analysis' | 'snippet';
