// Old addresses that now redirect (port of the RedirectView lines in config/urls.py).
// Permanent = 301, the /skills/ one is a temporary 302. Query strings are dropped, like the previous site did.
const P = (to: string): [string, number] => [to, 301]
const REDIRECTS: Record<string, [string, number]> = {
  '/skills/': ['/about/', 302],
  '/resources/': P('/products/'),
  '/project_1/': P('/case-studies/agrihitha/'),
  '/project_2/': P('/case-studies/agrihitha-mobile/'),
  '/project_3/': P('/case-studies/farmrobo/'),
  '/project_4/': P('/case-studies/itnt-hub/'),
  '/project_5/': P('/case-studies/naan-mudhalvan/'),
  '/project_6/': P('/case-studies/nutrifact/'),
  '/project_7/': P('/case-studies/speed-exam/'),
  '/project_8/': P('/case-studies/task/'),
  '/project_9/': P('/case-studies/vitti-living/'),
  '/project_11/': P('/case-studies/zora/'),
  '/index.html': P('/'),
  '/pages/common/whyme.html': P('/about/'),
  '/pages/common/skills.html': P('/skills/'),
  '/pages/common/resources.html': P('/products/'),
  '/pages/common/works.html': P('/works/'),
  '/pages/common/thank-you.html': P('/thank-you/'),
  '/pages/common/contact.html': P('/contact/'),
  '/pages/common/comingsoon.html': P('/coming-soon/'),
  '/pages/case_studies/agrihitha_web.html': P('/project_1/'),
  '/pages/case_studies/agrihithaa.html': P('/project_2/'),
  '/pages/case_studies/farmrobo_drone.html': P('/project_3/'),
  '/pages/case_studies/iTNT.html': P('/project_4/'),
  '/pages/case_studies/naanmudhalvan.html': P('/project_5/'),
  '/pages/case_studies/nutrifact.html': P('/project_6/'),
  '/pages/case_studies/speedexam.html': P('/project_7/'),
  '/pages/case_studies/task.html': P('/project_8/'),
  '/pages/case_studies/vittiliving.html': P('/project_9/'),
  '/pages/case_studies/zora_travelapp.html': P('/project_10/'),
  '/pages/case_studies/zora.html': P('/project_10/'),
}

export default defineEventHandler((event) => {
  const hit = REDIRECTS[event.path.split('?')[0]]
  if (hit) return sendRedirect(event, hit[0], hit[1])
})
