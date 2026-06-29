const BASE_URL = '/api';

function getToken() {
  return localStorage.getItem('blog_token');
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (networkErr) {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const message = data?.message || `Request failed with status ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, auth: false }),
  me: () => request('/auth/me'),
  updateProfile: (payload) => request('/auth/me', { method: 'PUT', body: payload }),

  // Posts
  getPosts: ({ search = '', page = 1, limit = 9 } = {}) => {
    const params = new URLSearchParams({ search, page, limit });
    return request(`/posts?${params.toString()}`, { auth: false });
  },
  getMyPosts: ({ page = 1, limit = 9 } = {}) => {
    const params = new URLSearchParams({ page, limit });
    return request(`/posts/mine?${params.toString()}`);
  },
  getPost: (id) => request(`/posts/${id}`, { auth: false }),
  createPost: (payload) => request('/posts', { method: 'POST', body: payload }),
  updatePost: (id, payload) => request(`/posts/${id}`, { method: 'PUT', body: payload }),
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),

  // Comments
  createComment: (postId, payload) => request(`/posts/${postId}/comments`, { method: 'POST', body: payload }),
  updateComment: (id, payload) => request(`/comments/${id}`, { method: 'PUT', body: payload }),
  deleteComment: (id) => request(`/comments/${id}`, { method: 'DELETE' }),

  // Public user profiles
  getUserProfile: (username, { page = 1, limit = 9 } = {}) => {
    const params = new URLSearchParams({ page, limit });
    return request(`/users/${username}?${params.toString()}`, { auth: false });
  }
};

export { getToken };
