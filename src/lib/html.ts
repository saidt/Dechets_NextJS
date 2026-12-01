/**
 * The response body: JSON when the response says so, else its text. Generic: the caller
 * states what it expects (const data: X = await getResponseJson(...)); there is no run-time
 * check, so validate with a zod schema where the content matters.
 */
export async function getResponseJson<T = unknown>(response: Response) : Promise<T> {
  const contentType = response.headers.get("content-type");

  if (contentType && contentType.includes("application/json")) {
    return (await response.json()) as T;
    // Handle JSON data
  } else {
    return (await response.text()) as T;
    // Handle non-JSON response
  }
}

/** Like getResponseJson, but throws the API's { error } message (or the status) when the response is not ok. */
export async function getResponseData<T = unknown>(response: Response, title: string) : Promise<T> {
  const data = await getResponseJson<unknown>(response)
  if (!response.ok) {
    const apiError = data !== null && typeof data === 'object' && 'error' in data ? (data as { error?: unknown }).error : undefined;
    const error = apiError ? String(apiError) : `${title}: ${response.status} / ${response.statusText}`;
    throw new Error(error)
  }
  return data as T;
}

export function getAllCookies() {
  if (typeof document === 'undefined') {
    return ''
  }

  return document.cookie
}