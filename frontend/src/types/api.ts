export interface ApiSuccessResponse<T, M = unknown> {
  success: true;
  message: string;
  data: T;
  meta: M | null;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: unknown;
}
