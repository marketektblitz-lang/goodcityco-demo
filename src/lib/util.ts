export const pad = (n: number) => String(n).padStart(2, '0')
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromISO = (s: string) => new Date(s + 'T12:00:00')
export const today = () => toISO(new Date())
export const addDays = (s: string, n: number) => { const d = fromISO(s); d.setDate(d.getDate() + n); return toISO(d) }
export const diffDays = (a: string, b: string) => Math.round((fromISO(a).getTime() - fromISO(b).getTime()) / 86400000)
export const mondayOf = (s: string) => { const d = fromISO(s); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return toISO(d) }
export const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const money2 = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export const fmtDate = (s: string) => s ? fromISO(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
export const fmtShort = (s: string) => s ? fromISO(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'
export const monthLabel = (s: string) => fromISO(s).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
export const initials = (n: string) => n.split(' ').map(x => x[0]).slice(0, 2).join('')
export const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(' ')
export const uid = () => Math.random().toString(36).slice(2, 10)
export function download(name: string, text: string, mime = 'text/plain') {
  const b = new Blob([text], { type: mime }); const u = URL.createObjectURL(b); const a = document.createElement('a')
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 500)
}
export const toCSV = (rows: (string | number)[][]) => rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
