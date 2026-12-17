export type WizardStep = 1 | 2 | 3;

export type StepStatus = 'idle' | 'loading' | 'success' | 'warning' | 'error';

export type AlightEndpoint =
  | '/api/alight/send-magiclink'
  | '/api/alight/verify-account'
  | '/api/alight/apply-premium';

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  endpoint: AlightEndpoint;
  status: number;
  ok: boolean;
  durationMs: number;
  requestPreview: Record<string, unknown>;
  responsePreview: Record<string, unknown>;
}

export interface FeedbackBanner {
  type: 'status' | 'completion' | 'warning' | 'error';
  title: string;
  message: string;
  action?: {
    label: string;
    targetStep: WizardStep;
  };
}

export interface ActivationState {
  currentStep: WizardStep;
  direction: 1 | -1;
  email: string;
  rawLink: string;
  idToken: string;
  stepStatuses: Record<WizardStep, StepStatus>;
  feedback: FeedbackBanner | null;
  logs: ActivityLogEntry[];
}

export interface ApiProxyResponse<T = unknown> {
  ok: boolean;
  status: number;
  message: string;
  idToken?: string;
  data?: T;
  durationMs: number;
}
