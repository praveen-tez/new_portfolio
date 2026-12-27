import { studies } from './recent-case-studies.mjs'
// Run once on each existing portfolio database. The CMS remains the source of truth.
import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
const db = new Database(process.env.DATABASE_PATH || './data/portfolio.db', { fileMustExist: true })
mkdirSync('backups', { recursive: true, mode: 0o700 })
const backup = 'backups/before-portfolio-refresh-' + Date.now() + '.db'
await db.backup(backup)
console.log('Backup', backup)
const run = (sql, ...args) => db.prepare(sql).run(...args)
db.transaction(() => {
  db.exec('CREATE TABLE IF NOT EXISTS portfolio_updates (name TEXT PRIMARY KEY)')
  if (!run("INSERT OR IGNORE INTO portfolio_updates VALUES ('resume-2026-12')").changes) return
  const copy = {
    'hero.title': 'I design and build products for complex workflows.',
    'hero.lead': '6+ years in product design, from booking farm services to managing privacy requests in enterprise software.',
    'hero.board_button': 'Explore my work', 'hero.hire_button': 'Contact me', 'hero.resume_button': 'Résumé (PDF)',
    'profile.location': 'Hyderabad, India', 'profile.city': 'Hyderabad, India',
    'about.card_contact': 'Get in touch', 'about.title': 'Behind the badge',
    'about.end_heading': 'Have a product challenge in mind?', 'about.end_text': 'Tell me who you’re designing for and where they get stuck.',
    'works.heading': 'Selected work', 'works.intro': 'Explore the case files by industry. Each file explains the problem, my role and the design I delivered.',
    'works.closing_button': 'Discuss a project', 'board.help': 'Select a case to read the brief and see the work.',
    'contact.heading': 'Get in touch', 'contact.intro': 'I’m open to full-time design roles and freelance projects. Email me directly or use the form.',
    'contact.form_intro': 'Tell me about the role or project, your team and any dates you have in mind.',
    'ui.open_a_new_file': 'Send me a message', 'ui.open_full_case_file': 'View project',
    'ui.open_the_file': 'View project', 'ui.read_the_case_file': 'View project',
    'ui.what_i_would_do_differently': 'What I learned',
    'loader.looking': 'Opening the archive', 'loader.scanning': 'Loading case files', 'loader.found': 'Access granted',
    'method.heading': 'How I investigate a problem', 'method.intro': 'The questions I ask from the first brief through launch.',
    'method.briefing': 'Who needs help, and what are they trying to do?',
    'method.evidence': 'Where does the current workflow break down?',
    'method.solution': 'Which steps can we remove or simplify?',
    'method.validation': 'Can people complete the task on their own?',
    'method.outcomes': 'What changed after launch, and what needs another iteration?',
    'products.heading': 'Products and experiments', 'products.intro': 'Tools I design and build outside client work. Try a live product or explore the thinking behind a prototype.',
    'blog.heading': 'Design field notes', 'blog.intro': 'Decisions from my project files, from rural service bookings to role-based onboarding.',
    'cta.heading': 'What are you working on?', 'cta.text': 'I work with teams on product design, design systems and working prototypes.', 'cta.button': 'Get in touch',
  }
  for (const [key, value] of Object.entries(copy)) {
    if (!run('UPDATE sitetext SET value=? WHERE key=?', value, key).changes)
      run('INSERT INTO sitetext (key,label,value) VALUES (?,?,?)', key, key, value)
  }
  const bio = 'I’m Teja. My favorite part of product design is following a question that sounds simple. On Agrihitha, it was “What happens after a farmer taps Book?”\n\nThe farmer wants to know when the pilot will arrive. The pilot needs directions to the field. The field agent needs to know which bookings still need attention. I designed three apps around those different views of the same booking.\n\nAt Quantana, I follow the same trail from the first sketch to the working product. I build prototypes, walk through them with engineers and test the details with QA.'
  run('UPDATE aboutprofile SET body=? WHERE id=(SELECT min(id) FROM aboutprofile)', bio)
  run("UPDATE page SET content=? WHERE slug='about'", bio)
  run("UPDATE page SET content=replace(content,'Visakhapatnam, India','Hyderabad, India') WHERE slug IN ('privacy-policy','terms')")
  run("UPDATE aboutsection SET enabled=0 WHERE heading='The cases' AND NOT EXISTS (SELECT 1 FROM aboutactivity WHERE section_id=aboutsection.id)")
  run(`UPDATE sitesettings SET hero_company_name='Quantana Pvt. Ltd.', hero_company_url='', hero_company_role='Design Engineer II (UI/UX)',
    hero_subtitle='Senior Product Designer & Design Engineer', hero_description=?, seo_description=?, footer_text='Hyderabad, India'`,
    copy['hero.lead'], 'Teja Praveen Alamanda, senior product designer and design engineer in Hyderabad. Explore 6+ years of work in enterprise software, public services and AI products.')
  const stats = [['18+', 'Projects led at LDev'], ['10+', 'Usability tests at LDev'], ['9+', 'Designers mentored at LDev']]
  stats.forEach(([value,label], i) => {
    run('UPDATE stat SET value=?, label=? WHERE "order"=?', value, label, i+1)
    run(`UPDATE sitesettings SET stat_${i+1}_number=?, stat_${i+1}_label=?`, value, label)
  })
  run("UPDATE stat SET enabled=0 WHERE label='Designers Mentored' AND \"order\"=4")
  const history = [
    ['Design Engineer II (UI/UX)', 'Quantana Pvt. Ltd.', 'Nov 2025 – Present', 'I design role-based workflows, dashboards and reusable components for enterprise, mobile and web products. I review prototypes and implementations with clients, developers and QA.'],
    ['Product Designer', 'Freelance', 'Jul – Nov 2025', 'Independent UX, UI and prototyping work for Visual Integra and Medicare 247.'],
    ['Product Designer', 'LDev Technologies Pvt. Ltd.', 'Feb 2021 – Jun 2025', 'Led 18+ design projects across web, mobile and admin platforms. Conducted 10+ usability tests and mentored 9+ junior designers.'],
    ['UI/UX Design Intern', 'LDev Technologies Pvt. Ltd.', 'Nov 2020 – Jan 2021', 'Responsive interfaces, UI/UX design and Flutter mobile development.'],
    ['Web Development Intern', 'Swecha Organisation', 'Jun – Jul 2019', 'Led a web application project and coordinated task allocation, reviews and delivery.'],
    ['B.Tech in Computer Science and Engineering', 'Visakha Institute of Engineering & Technology, Visakhapatnam', 'Jun 2016 – Oct 2020', ''],
  ]
  history.forEach(([title, org, period, description], i) => run(
    'INSERT INTO timelineentry(kind,title,organisation,period,description,"order") SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM timelineentry WHERE organisation=? AND period=?)',
    i===5?'education':'experience', title, org, period, description, i+1, org, period))
  run("UPDATE navitem SET enabled=0 WHERE url='/blog/' AND location='header'")
  run(`INSERT INTO mobilenavigationlink(name,url,icon_class,"order") SELECT 'About','/about/','bx bx-user',5 WHERE NOT EXISTS (SELECT 1 FROM mobilenavigationlink WHERE url='/about/')`)
  run("UPDATE sitesection SET heading='Priority cases' WHERE key='work'")
  run("UPDATE sitesection SET description='Teams and organizations I’ve worked with across product design and delivery.' WHERE key='clients'")
  run("UPDATE casestudy SET filter_group='fintech',show_on_home=1 WHERE slug='zenny-ai'")
  run("UPDATE casestudy SET filter_group='travel', show_on_works=1, works_image_url=card_image_url WHERE slug='zora'")
  run("UPDATE casestudy SET show_on_home=1, card_image_url=works_image_url WHERE slug='agrihitha-mobile' AND card_image_url=''")
  run("UPDATE casestudy SET show_on_home=0 WHERE slug IN ('zora','farmrobo','agrihitha')")
  run("UPDATE casestudy SET reflection=? WHERE slug='itnt-hub'", 'One registration form asked different groups to make sense of the same questions. Splitting the flow by role let us ask for the details each group needed. I would track completion by role in the next release to see where people still drop out.')
  run("UPDATE casestudy SET my_role='Product designer' WHERE slug IN ('speed-exam','vitti-living') AND my_role=''")
  run("UPDATE casestudy SET works_title='Agrihitha website',page_title='Agrihitha website',title='Agrihitha website' WHERE slug='agrihitha'")
  run("UPDATE contentblock SET body=substr(body,1,instr(body,'<p><strong>Full case study:')-1) WHERE case_study_id=(SELECT id FROM casestudy WHERE slug='agrihitha') AND instr(body,'<p><strong>Full case study:')>0")
  run("UPDATE product SET tagline='A travel planning concept in development, with editable AI itineraries.' WHERE slug='zora'")
  run("UPDATE product SET tagline='Scan receipts, review spending and plan a monthly budget.' WHERE name='Zenny AI'")
  const files = [
    ['itnt-hub','Lead product designer','I split a single registration flow into paths for students, researchers, startups, investors and administrators. Registrations grew 45% in four months.'],
    ['agrihitha-mobile','Lead product designer','I designed three apps for farmers, pilots and field agents. Average booking time fell 60% after we simplified the steps.'],
    ['zenny-ai','Designer and developer','I built a mobile-first finance app that reads receipts and tracks spending against a monthly budget.'],
    ['naan-mudhalvan','Product designer','I designed registration and career guidance for students, alongside the web and admin tools educators use to manage the service.'],
    ['task','Senior UI/UX designer','I redesigned the TASK website and reorganized administrative dashboards so teams could find the data relevant to their role.'],
    ['farmrobo','Designer and developer','I designed and built a tablet app for drone operators to map fields, monitor operations and manage spraying jobs.'],
    ['nutrifact','Product designer','I designed separate dashboards for teams managing nutrition plans and clients following their diets.'],
    ['speed-exam','Product designer','I redesigned the public website and internal exam panels for schools and colleges, bringing inconsistent layouts into one responsive system.'],
    ['vitti-living','Product designer','I reorganized the website navigation and brought the visual design across mobile and desktop in line with the Vitti Living brand.'],
    ['agrihitha','Designer and developer','I designed and built a website where farmers could explore precision agriculture services and contact the team.'],
    ['zora','Product designer · Concept','A travel planning concept that combines discovery, editable AI itineraries and booking in one flow.'],
  ]
  files.forEach(([slug, role, tagline],i) => run('UPDATE casestudy SET works_order=?, my_role=?, tagline=? WHERE slug=?',i+1,role,tagline,slug))
  run("UPDATE boardgroup SET \"order\"=CASE name WHEN 'Government' THEN -3 WHEN 'Farming' THEN -2 ELSE \"order\" END")
  const notes = [
    ['booking-in-the-field', 'What a farmer needs after tapping Book', 'A booking crosses three pairs of hands. Here’s how that shaped the Agrihitha apps.', 'Agrihitha, Field research', '/assets/projects/case_studies/agrihitha/agrihitha-mobile.webp',
    `<p>When farmers booked a service over the phone, they could finish the call without knowing when the pilot would arrive or whether the job was complete. A shorter form could save time and still leave that uncertainty untouched.</p>
<h2>Follow the job across three roles</h2>
<p>For Agrihitha, I mapped the work of farmers, pilots and field agents separately. A farmer needs to book a service and follow its progress. A pilot needs the job details and a route. An agent may be helping someone book from a field with unreliable connectivity.</p>
<p>We gave each group a separate view. That meant carrying the job from one person to the next without asking everyone to understand the whole operation.</p>
<h2>Test with the constraints in place</h2>
<p>Field testing brought the booking steps into focus. We shortened the sequence, paired visual cues with Telugu and English, and supported offline access for agents. The project reported a 60% drop in average booking time.</p>
<p>I would also measure how often farmers need to call for an update after booking. That would tell us whether the design addressed the uncertainty that started the investigation.</p>
<p><a href="/case-studies/agrihitha-mobile/">Read the Agrihitha case file</a></p>`],
    ['role-based-onboarding','When one sign-up form serves five audiences','How a shared registration flow became five paths through the iTNT platform.', 'Onboarding, GovTech','/assets/projects/case_studies/itnt/cover1.webp',
    `<p>At iTNT, students, researchers, startups, investors and administrators came to the same platform for different reasons. The shared registration flow confused people. Usability reviews also exposed friction in finding programs.</p>
<h2>Decide where the paths should split</h2>
<p>I separated registration by role. People choose how they are joining, fill in the details for that role and confirm by email or one-time code. After sign-in, their dashboard surfaces relevant programs and updates.</p>
<p>There is a cost to that first choice. A researcher founding a startup could reasonably identify with two roles. In a follow-up test, I would give someone that scenario and see whether they can choose a path and recover if they pick the wrong one.</p>
<h2>Read the results by audience</h2>
<p>Registrations rose 45% in four months and onboarding time fell 35% across the project. Those overall figures cannot tell us which group benefited most. I would compare completion and time spent at each step by role before deciding which form to revise next.</p>
<p><a href="/case-studies/itnt-hub/">Read the iTNT case file</a></p>`],
  ]
  for (const [slug,title,summary,tags,cover,body] of notes) run(
    "INSERT INTO blogpost(slug,title,summary,tags,cover_image_url,body,published_on,is_published) SELECT ?,?,?,?,?,?,'2026-12-27',1 WHERE NOT EXISTS (SELECT 1 FROM blogpost WHERE slug=?)",
    slug,title,summary,tags,cover,body,slug)
})()
db.transaction(() => {
  if (!run("INSERT OR IGNORE INTO portfolio_updates VALUES ('latest-projects-2026')").changes) return
  const projects = [
    ['charantra','Charantra','FinTech','fintech','Design Engineer II (UI/UX)','SimplyBiz · M&A and capital raising','I design buyer and seller workflows for SimplyBiz, from readiness assessments to AI-assisted matching and deal management.',[
      ['Two sides of a deal','A business preparing for a transaction and a buyer assessing an opportunity approach the same deal from different perspectives. My work spans both sides of the platform.'],
      ['From readiness to matching','I design the assessment experience and the workflows around AI matchmaking. The design question is how to connect what a business shares about its readiness with what a buyer needs to evaluate a match.'],
      ['Deal management','My scope continues after a match, into the interface buyers and sellers use to manage a deal.']]],
    ['boss-jobs','Boss Jobs','Recruitment','recruitment','Design Engineer II (UI/UX)','Recruitment and career development','I design experiences for job seekers, recruiters, mentors and tutors, connecting hiring with learning and career development.',[
      ['Four people, four goals','Job seekers look for work and ways to develop their skills. Recruiters evaluate candidates. Mentors guide people through career choices, while tutors support learning.'],
      ['Learning and progression','My design work includes the learning and gamification experiences alongside recruitment. A question that guides this work is how to make progress useful to someone preparing for a job.']]],
    ['ascenra','Ascenra','Privacy','privacy','Design Engineer II (UI/UX)','Enterprise privacy and consent','I design consent management, grievance handling and approval workflows across consumer applications and enterprise tools.',[
      ['Consumer and enterprise views','A person managing consent and a team reviewing requests need different information. My scope covers the consumer applications as well as the enterprise interfaces.'],
      ['Requests and approvals','I design the workflows teams use to handle grievances and review approvals, along with the analytics views that bring activity together.'],
      ['Integration surfaces','My work also covers SDK interfaces, where product teams connect privacy controls to their own applications.']]],
    ['sufal-bangla','Sufal Bangla / Samriddha Bangla','GovTech','govtech','UX designer · Development initiation','Government of West Bengal','I designed the admin, outlet and citizen applications for the Government of West Bengal and helped initiate development.',[
      ['A service with three audiences','My main responsibility was the user experience across the service. I designed separate applications for administrators, outlet staff and citizens.'],
      ['Admin, outlet and citizen apps','The admin application serves people overseeing the service. The outlet app is for staff working at the outlet, and the citizen app is the customer-facing experience. Each interface needed to reflect the responsibilities of the person using it.'],
      ['Moving into development','I also took the initiative to get development started, bringing the UX work into the first stage of implementation.']]],
  ]
  run('UPDATE casestudy SET works_order=works_order+4')
  projects.forEach(([slug,title,category,filter,role,platform,tagline,sections],i) => {
    const cover = '/assets/projects/files/'+slug+'.svg'
    const row=run('INSERT INTO casestudy(slug,title,category,filter_group,my_role,platform,tagline,card_description,works_order,"order",show_on_home,card_image_url,works_image_url) SELECT ?,?,?,?,?,?,?,?,?,?,0,?,? WHERE NOT EXISTS (SELECT 1 FROM casestudy WHERE slug=?)',slug,title,category,filter,role,platform,tagline,tagline,i+1,i+1,cover,cover,slug)
    if(row.changes) sections.forEach(([heading,body],n)=>run('INSERT INTO contentblock(case_study_id,"order",stage,heading,nav_label,body) VALUES (?,?,?,?,?,?)',String(row.lastInsertRowid),n+1,n?'solution':'briefing',heading,heading,body))
  })
  run("INSERT INTO boardgroup(name,categories,\"order\",enabled) VALUES ('Enterprise','Privacy, Recruitment',0,1)")
})()
db.transaction(() => {
  if (!run("INSERT OR IGNORE INTO portfolio_updates VALUES ('featured-files-2026')").changes) return
  run("UPDATE casestudy SET show_on_home=1,card_image_url=coalesce(nullif(card_image_url,''),works_image_url) WHERE slug='agrihitha-mobile'")
  run("UPDATE sitesection SET heading='Selected case studies' WHERE key='work' AND heading='Priority cases'")
})()
run("UPDATE blogpost SET cover_image_url='/assets/blog/ux-ui.svg' WHERE slug='ux-vs-ui-design-whats-the-difference' AND cover_image_url LIKE 'https://cdn-images-1.medium.com/%'")
db.transaction(() => {
  const applyCopy = run("INSERT OR IGNORE INTO portfolio_updates VALUES ('case-study-editorial-v2')").changes
  if (!applyCopy) return
  for (const [slug, study] of Object.entries(studies)) {
    const record = db.prepare('SELECT id FROM casestudy WHERE slug=?').get(slug)
    if (!record) throw new Error(`Missing case study: ${slug}`)
    run('UPDATE casestudy SET title=?,tagline=?,card_description=?,platform=? WHERE id=?',study.title,study.tagline,study.tagline,study.platform,record.id)
    const {id} = record
    const key = String(id)
    run('DELETE FROM contentblock WHERE case_study_id=?',key)
    study.sections.forEach(([stage,heading,body,type,items],i) => run(
      'INSERT INTO contentblock(case_study_id,"order",enabled,block_type,stage,heading,nav_label,body,items) VALUES(?,?,1,?,?,?,?,?,?)',
      key,i+1,type,stage,heading,heading,body,items))
  }
})()
db.close()
