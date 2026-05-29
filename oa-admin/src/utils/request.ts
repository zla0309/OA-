const BASE_URL = '';

interface RequestOptions extends RequestInit {
  body?: any;
}

export async function request(url: string, options: RequestOptions = {}) {
  const token = localStorage.getItem('oa_token');
  const headers = new Headers(options.headers || {});

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let body = options.body;
  if (body && typeof body === 'object' && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${url}`, {
      ...options,
      headers,
      body,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let message = '请求错误';
      try {
        const errJson = JSON.parse(errorText);
        message = errJson.message || message;
      } catch (e) {
        message = errorText || message;
      }
      throw new Error(message);
    }

    const resJson = await response.json();
    if (resJson.code !== 200) {
      throw new Error(resJson.message || '操作失败');
    }
    return resJson.data;
  } catch (error: any) {
    console.error('API Request Error:', error);
    throw error;
  }
}
