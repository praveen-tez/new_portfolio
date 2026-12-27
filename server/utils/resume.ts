// The shape of the resume document, and a cleaner that keeps only what is allowed.
export interface ResumeDoc {
  tagline: string; location: string; phone: string; summary: string
  jobs: { title: string; org: string; place: string; when: string; points: string[]; projects: { name: string; text: string }[]; extra: string }[]
  initiativesIntro: string
  initiatives: { name: string; text: string }[]
  skills: { label: string; text: string }[]
  tools: { label: string; text: string }[]
  education: { title: string; school: string; when: string }[]
  certs: { title: string; issuer: string; date: string }[]
}

const s = (v: unknown, max = 2000) => String(v ?? '').trim().slice(0, max)
const arr = <T>(v: unknown, f: (x: any) => T, max = 60): T[] => (Array.isArray(v) ? v.slice(0, max).map(f) : [])

export const emptyResume = (): ResumeDoc => normalizeResume({})

export function normalizeResume(d: any): ResumeDoc {
  d = d && typeof d === 'object' ? d : {}
  return {
    tagline: s(d.tagline, 200), location: s(d.location, 120), phone: s(d.phone, 40), summary: s(d.summary, 2500),
    jobs: arr(d.jobs, (j) => ({ title: s(j?.title, 150), org: s(j?.org, 150), place: s(j?.place, 100), when: s(j?.when, 60), points: arr(j?.points, (p) => s(p, 600), 20).filter(Boolean), projects: arr(j?.projects, (p) => ({ name: s(p?.name, 120), text: s(p?.text, 600) }), 20).filter((p) => p.name || p.text), extra: s(j?.extra, 600) }), 20),
    initiativesIntro: s(d.initiativesIntro, 400),
    initiatives: arr(d.initiatives, (p) => ({ name: s(p?.name, 120), text: s(p?.text, 600) })).filter((p) => p.name || p.text),
    skills: arr(d.skills, (p) => ({ label: s(p?.label, 120), text: s(p?.text, 800) })).filter((p) => p.label || p.text),
    tools: arr(d.tools, (p) => ({ label: s(p?.label, 120), text: s(p?.text, 800) })).filter((p) => p.label || p.text),
    education: arr(d.education, (p) => ({ title: s(p?.title, 200), school: s(p?.school, 200), when: s(p?.when, 60) })).filter((p) => p.title || p.school),
    certs: arr(d.certs, (p) => ({ title: s(p?.title, 200), issuer: s(p?.issuer, 120), date: s(p?.date, 40) }), 80).filter((p) => p.title),
  }
}
