export enum Role {
  MEMBER = 'MEMBER',
  ADMIN = 'ADMIN'
}

export interface Member {
  id: string;
  name: string;
  mobile: string;
  role: Role;
  hasVoted: boolean;
  otp?: string; // For simulation only
  workstation?: string;
  employeeId?: string;
  password?: string;
}

export interface Candidate {
  id: string;
  name: string;
  symbolUrl: string; // Placeholder URL
  voteCount: number;
  ballotNumber: string;
  post: string;
}

export interface Election {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'active' | 'completed';
  candidates: Candidate[];
  totalVoters: number;
}

export interface AuditLog {
  id: string;
  timestamp: string; // ISO string
  action: string;
  details: string;
  actor: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}