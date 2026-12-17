export type InteractionStage = 1 | 5 | 20;

export interface ContradictionAlert {
  detected: boolean;
  old_belief: string;
  new_truth: string;
}

export interface EvidenceCard {
  source: string;
  bank: string;
  tags: string[];
  snippet: string;
}

export interface BandWarRoomMessage {
  agent: string;
  message: string;
}

export interface DealRoomBrief {
  summary: string;
  contradiction_alert: ContradictionAlert;
  evidence_cards: EvidenceCard[];
  band_war_room: BandWarRoomMessage[];
  proposed_action: string;
  requires_approval: boolean;
}

export interface RecoveryLogEntry {
  timestamp: string;
  level?: "info" | "warn" | "error" | "success";
  error_code?: number | string;
  attempt?: number;
  model?: string;
  temperature?: number;
  status?: string;
  detail?: string;
  message?: string;
}

export interface BriefResponse {
  raw_groq_response: string;
  dealroom_brief: DealRoomBrief;
  recovery_logs: RecoveryLogEntry[] | string[];
  latency_ms: number;
}

export interface SeedResponse {
  status: string;
  touchpoints_loaded: number;
  bank_id: string;
}

export interface ApproveResponse {
  status: string;
  retained_in_bank: string;
}
