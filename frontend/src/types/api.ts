export interface User {
  name: string;
  username: string;
}

export interface Meeting {
  _id: string;
  user_id?: string;
  meetingCode: string;
  date: string;
  __v: number;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
}

export interface AddActivityPayload {
  token: string;
  meeting_code: string;
}

export interface AuthResponse {
  token: string;
}
