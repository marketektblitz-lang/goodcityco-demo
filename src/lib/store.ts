import { useSyncExternalStore } from 'react'
import type { State } from './types'
import { seed } from './seed'
const KEY = 'gcc-demo-v2'
function load(): State {
  try { const r = localStorage.getItem(KEY); if (r) { const s = JSON.parse(r); if (s.v === 2) return s } } catch { /* ignore */ }
  const s = seed(); try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ignore */ }
  return s
}
let state: State = load()
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())
export function update(fn: (s: State) => void) {
  const n = structuredClone(state); fn(n); state = n
  try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { /* ignore */ }
  emit()
}
export function resetDemo() { state = seed(); try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ } emit() }
window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); emit() } })
export const getState = () => state
export function useStore(): State { return useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb) } }, () => state) }
export const isAuthed = () => localStorage.getItem('gcc-auth') === '1'
