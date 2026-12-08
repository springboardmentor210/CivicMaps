
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// Retrieve the saved JWT token.
export function getAuthToken(): string | null {
  return (
    localStorage.getItem('civicmaps_token') ||
    sessionStorage.getItem('civicmaps_token')
  );
}

// Save the token according to the Remember me option.
export function saveAuthToken(token: string, rememberMe: boolean): void {
  clearAuthToken();

  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem('civicmaps_token', token);
}

// Remove the token during logout.
export function clearAuthToken(): void {
  localStorage.removeItem('civicmaps_token');
  sessionStorage.removeItem('civicmaps_token');
}

interface ApiRequestOptions extends RequestInit {
  auth?: boolean;
}

// Shared function for communicating with the backend.
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { auth = true, headers: customHeaders, body, ...requestOptions } = options;

  const headers = new Headers(customHeaders);

  if (body && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getAuthToken();

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...requestOptions,
    headers,
    body,
  });

  const responseData = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      responseData?.message || `Request failed (${response.status})`,
    );
  }

  return responseData as T;
}
