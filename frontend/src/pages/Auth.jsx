import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, signup } from '../api/client'
import Navbar from '../components/Navbar'
import Tilt from '../components/Tilt'

// One form for both pages. `mode` is "login" or "signup".
export default function Auth({ mode }) {
  const isSignup = mode === 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await (isSignup ? signup(form) : login(form))
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="auth-page">
        <Tilt className="card auth-card" max={4}>
          <h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2>
          <p className="muted">{isSignup ? 'Start finding root causes in minutes.' : 'Log in to your dashboard.'}</p>
          <form onSubmit={submit}>
            {isSignup && <input placeholder="Your name" value={form.name} onChange={update('name')} required />}
            <input type="email" placeholder="Work email" value={form.email} onChange={update('email')} required />
            <input type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={update('password')} required />
            {error && <p className="error">{error}</p>}
            <button className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
            </button>
          </form>
          <p className="muted small">
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Log in' : 'Sign up'}</Link>
          </p>
        </Tilt>
      </main>
    </>
  )
}
