export type Track = 'Keynote' | 'Workshop' | 'Build' | 'Networking';
export type Status = 'Registered' | 'Checked in' | 'Cancelled';

export const TRACKS: Track[] = ['Keynote', 'Workshop', 'Build', 'Networking'];

export interface Session {
  id: number;
  title: string;
  track: Track;
  start_time: string;
  end_time: string;
  room: string;
  host: string;
  capacity: number;
  description: string;
  taken: number;
  seats_left: number;
}

export interface SessionInput {
  title: string;
  track: Track;
  start_time: string;
  end_time: string;
  room: string;
  host: string;
  capacity: number;
  description: string;
}

export interface Registration {
  code: string;
  name: string;
  phone: string;
  email: string;
  session_id: number;
  session_title: string;
  start_time: string;
  end_time: string;
  status: Status;
  created_at: string;
}
