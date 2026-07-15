export interface SocatResult {
  id: string;
  mode: 'relay' | 'listen' | 'forward';
  source?: string;
  destination?: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  data: SocatData[];
  status: 'running' | 'completed' | 'stopped' | 'error';
  progress: number;
  error?: string;
}

export interface SocatData {
  id: string;
  type: 'sent' | 'received';
  content: string;
  timestamp: Date;
}

export interface SocatOptions {
  mode: 'relay' | 'listen' | 'forward';
  source?: string;
  destination?: string;
  protocol?: 'tcp' | 'udp' | 'ssl';
  verbose?: boolean;
}

