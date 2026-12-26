// The only file that talks to the backend.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const getToken = () => localStorage.getItem('token')
export const getName = () => localStorage.getItem('name')
export const logout = () => localStorage.clear()

async function request(path, body) {
  let res
  try {
    res = await fetch(API_URL + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server. It may be waking up, try again in a moment.')
  }
  if (res.status === 401 && getToken()) {
    logout()
    window.location.href = '/login'
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const detail = data.detail
    throw new Error(typeof detail === 'string' ? detail : 'Please check your input.')
  }
  return data
}

async function authenticate(path, body) {
  const data = await request(path, body)
  localStorage.setItem('token', data.token)
  localStorage.setItem('name', data.name)
}

export const signup = (body) => authenticate('/auth/signup', body)
export const login = (body) => authenticate('/auth/login', body)
export const getStats = () => request('/stats')
export const getComplaints = () => request('/complaints')
export const addComplaint = (body) => request('/complaints', body)
export const getInsights = (category) => request('/insights', { category })
