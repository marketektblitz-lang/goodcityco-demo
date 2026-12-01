import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../pub/Layout'

export default function Login() {
  const nav = useNavigate(); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim().toLowerCase() === 'getmovez@gmail.com' && pw === 'demo5678') { localStorage.setItem('gcc-auth', '1'); nav('/app') } else setErr('That email or password is not right. Use the demo login shown below.')
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Link to="/"><Logo /></Link></div>
        <form onSubmit={submit} className="card space-y-4 p-6">
          <div><h1 className="font-serif text-2xl font-semibold">Sign in</h1><p className="text-sm text-slate2">Staff back office and client project portal (demo).</p></div>
          <label className="block"><span className="lbl">Email</span><input className="inp" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label className="block"><span className="lbl">Password</span><input className="inp" type="password" autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)} required /></label>
          {err && <div role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
          <button className="btn btn-primary w-full">Sign in</button>
          <div className="rounded-md bg-mist p-3 text-sm"><div className="font-medium">Demo login</div><div className="text-slate2">getmovez@gmail.com / demo5678</div><button type="button" className="mt-2 text-sm font-medium text-coral" onClick={() => { setEmail('getmovez@gmail.com'); setPw('demo5678'); setErr('') }}>Fill in demo login</button></div>
        </form>
        <p className="mt-4 text-center text-sm"><Link className="text-slate2 hover:text-coral" to="/">← Back to website</Link></p>
      </div>
    </div>
  )
}
