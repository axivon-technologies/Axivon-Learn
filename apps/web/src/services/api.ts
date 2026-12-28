export interface ApiErrorResponse {
  code: string;
  message: string;
  statusCode?: number;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  error: ApiErrorResponse | null;
  meta?: Record<string, unknown>;
}

export class ApiRequestError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  let result: ApiEnvelope<T>;

  try {
    result = await response.json();
  } catch {
    throw new ApiRequestError(
      'The server returned an invalid response.',
      response.status
    );
  }

  if (!response.ok || !result.success) {
    throw new ApiRequestError(
      result.error?.message || 'Something went wrong.',
      response.status,
      result.error?.code
    );
  }

  return result.data;
}