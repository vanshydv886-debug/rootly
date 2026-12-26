import { Link, useNavigate } from 'react-router-dom'
import { getToken, logout } from '../api/client'
import { useTheme } from '../theme'

export default function Navbar() {
  const [theme, toggleTheme] = useTheme()
  const navigate = useNavigate()
  const loggedIn = !!getToken()

  return (
    <header className="nav">
      <Link to="/" className="logo">
        <span className="logo-mark" />
        Rootly
      </Link>
      <nav>
        <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode">
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        {loggedIn ? (
          <>
            <Link to="/dashboard" className="btn btn-ghost">Dashboard</Link>
            <button className="btn btn-ghost" onClick={() => { logout(); navigate('/') }}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">Log in</Link>
            <Link to="/signup" className="btn btn-primary">Get started</Link>
          </>
        )}
      </nav>
    </header>
  )
}
