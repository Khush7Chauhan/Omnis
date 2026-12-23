export interface RegisterBody {
  name: string;
  username: string;
  password: string;
}

export interface LoginBody {
  username: string;
  password: string;
}

export interface AddActivityBody {
  token: string;
  meeting_code: string;
}

export interface HistoryQuery {
  token?: string;
}

export interface ApiErrorResponse {
  message: string;
}

export interface LoginSuccessResponse {
  token: string;
}

export interface MessageResponse {
  message: string;
}

export type LoginResponse = LoginSuccessResponse | ApiErrorResponse;
export interface HistoryMeetingResponse {
  _id: string;
  user_id?: string;
  meetingCode: string;
  date: string;
  __v: number;
}

export type RegisterResponse = MessageResponse;
export type AddActivityResponse = MessageResponse;
export type HistoryResponse = HistoryMeetingResponse[] | ApiErrorResponse;
