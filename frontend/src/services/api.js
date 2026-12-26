const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API_BASE_URL = rawBaseUrl.replace(/\/$/, '');

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  let response;

  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      'Không thể kết nối tới máy chủ API. Nếu mới deploy lên Render (gói miễn phí), server có thể mất 30–50 giây để khởi động lại — vui lòng thử lại sau giây lát.'
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Yêu cầu thất bại (mã lỗi ${response.status}).`);
  }
  return data;
}

export function fetchTasks({ filter = 'all', priority = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (filter) params.set('filter', filter);
  if (priority) params.set('priority', priority);
  if (search && search.trim()) params.set('search', search.trim());
  const query = params.toString();
  return request(`/api/tasks${query ? `?${query}` : ''}`);
}

export function createTask(payload) {
  return request('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateTask(id, payload) {
  return request(`/api/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function toggleTaskCompletion(id) {
  return request(`/api/tasks/${id}/toggle`, {
    method: 'PATCH',
  });
}

export function deleteTask(id) {
  return request(`/api/tasks/${id}`, {
    method: 'DELETE',
  });
}
