import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Tilt from '../components/Tilt'
import './landing.css'

const FEATURES = [
  ['Auto-categorize', 'Every complaint is sorted into a category the moment it arrives. No spreadsheets.'],
  ['Find the root cause', 'See why customers are unhappy, not just that they are. AI groups complaints by the real problem.'],
  ['Act with confidence', 'Get one clear recommendation per issue, backed by how many customers reported it.'],
]

const STEPS = ['Collect complaints', 'AI groups them by root cause', 'Fix the problem that hurts most']

export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div className="blob blob-1" />
          <div className="blob blob-2" />
          <div className="hero-text">
            <p className="eyebrow">Customer feedback intelligence</p>
            <h1>Stop reading complaints.<br />Start fixing the cause.</h1>
            <p className="lead">
              Rootly turns hundreds of scattered customer complaints into a clear answer:
              what is going wrong, how often, and why.
            </p>
            <div className="hero-actions">
              <Link to="/signup" className="btn btn-primary btn-lg">Try it free</Link>
              <a href="#how" className="btn btn-ghost btn-lg">How it works</a>
            </div>
          </div>

          <Tilt className="scene" max={10}>
            <div className="layer layer-1">
              <small>Complaints this month</small>
              <strong>128</strong>
            </div>
            <div className="layer layer-2">
              <small>Top root cause</small>
              <strong>Sole detaches within months</strong>
              <div className="mini-bar"><span style={{ width: '78%' }} /></div>
            </div>
            <div className="layer layer-3">
              <small>Recommendation</small>
              <strong>Audit the shoe-glue supplier</strong>
            </div>
          </Tilt>
        </section>

        <section className="section">
          <div className="grid-3">
            {FEATURES.map(([title, text]) => (
              <Tilt key={title} className="card feature" max={6}>
                <h3>{title}</h3>
                <p>{text}</p>
              </Tilt>
            ))}
          </div>
        </section>

        <section className="section" id="how">
          <h2 className="center">How it works</h2>
          <ol className="steps">
            {STEPS.map((step, i) => (
              <li key={step}><span>{i + 1}</span>{step}</li>
            ))}
          </ol>
        </section>

        <section className="section cta">
          <h2>See what your customers are really telling you.</h2>
          <Link to="/signup" className="btn btn-primary btn-lg">Create free account</Link>
        </section>
      </main>
      <footer className="footer">© 2026 Rootly. Built with React, FastAPI and Groq.</footer>
    </>
  )
}
