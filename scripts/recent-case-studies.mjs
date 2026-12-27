// Confirmed project scope and role taxonomy. Avoids presenting proposed design work as shipped.
export const studies = {
  charantra: {
    title: 'Charantra · M&A and equity',
    tagline: 'Product design for M&A and equity workflows across readiness, matchmaking and deal management.',
    platform: 'SimplyBiz · M&A and equity',
    sections: [
      ['briefing', 'Two transaction paths in one platform', 'At Quantana, I work on Charantra, the M&A and equity offering within SimplyBiz. My design scope includes readiness assessments, AI-assisted matchmaking and deal management. The platform serves people preparing, evaluating and supporting transactions.', 'text', ''],
      ['problem', 'Make the transaction context clear', 'A company sale and an equity raise involve different parties and different decisions. The design challenge is to keep the transaction type, role and deal context understandable as people move through readiness, matching and deal management. This is a framing of the product scope, not a reported research finding.', 'text', ''],
      ['strategy', 'Design scope', 'The work spans three connected parts of the product. Each needs to make the current transaction and next task clear.', 'cards', 'Readiness assessment|Help a business prepare and organize information for a transaction.\nAI-assisted matchmaking|Support discovery between relevant deal participants with enough context to review a match.\nDeal management|Keep active transaction work organized for the parties involved.'],
      ['strategy', 'Roles in the platform', 'The role names below reflect the product scope. The design considerations are working hypotheses, not interview findings.', 'personas', [
        ['Buyer', 'M&A', 'Acquisition side', 'Review an opportunity against acquisition criteria.', 'A match may not show which information is missing.', 'Keep match context and outstanding information visible.'],
        ['Seller', 'M&A', 'Business sale side', 'Prepare and share information with prospective buyers.', 'Preparation and disclosure may need different levels of visibility.', 'Make sharing state and audience clear.'],
        ['Investee', 'Equity', 'Fundraising side', 'Present a business seeking investment.', 'A funding opportunity can be confused with a sale listing.', 'Keep the funding intent explicit.'],
        ['Investor', 'Equity', 'Investment side', 'Review a business seeking capital.', 'A recommendation alone may not explain fit.', 'Present relevant deal context with the recommendation.'],
        ['Advisor', 'Advisory', 'Representing a party', 'Support a client through a transaction.', 'The represented party and transaction can change by mandate.', 'Keep client and transaction context visible.'],
        ['Admin', 'Platform administration', 'Multiple admin types', 'Use the administrative tools available to their admin type.', 'Different admin types can have different responsibilities.', 'Make role context and available actions clear.'],
      ].map(row => row.join('|')).join('\n')],
      ['validation', 'What I would validate', 'I would test whether people can identify the transaction type, explain why a match is relevant and find the information they need to continue. I would include buyers, sellers, investors, investees, advisors and the different admin types. I do not have outcome metrics or research findings to report for this case.', 'text', ''],
    ],
  },
  'boss-jobs': {
    title: 'Boss Jobs · Recruitment, mentoring and learning',
    tagline: 'Designing role based experiences for mentors, recruiters, tutors and students or candidates.',
    platform: 'Recruitment · Mentoring · Learning',
    sections: [
      ['briefing', 'Four roles around career progress', 'At Quantana, I work on Boss Jobs across recruitment, mentoring and learning. The product brings together mentors, recruiters, tutors and students or candidates. My case study focuses on how these roles and their distinct tasks can remain clear within one product.', 'text', ''],
      ['problem', 'Keep each role’s next step clear', 'A mentor, recruiter, tutor and student or candidate come to the product with different responsibilities. The design challenge is to make the active role, task and next step easy to recognize, especially when learning and hiring experiences sit alongside each other. This is a design framing based on the confirmed role scope, not a user-research finding.', 'text', ''],
      ['strategy', 'Product areas in scope', 'The work connects career support, learning and hiring. These areas need distinct actions and clear handoffs between roles.', 'cards', 'Mentoring|Support a student or candidate through career guidance.\nLearning|Give tutors and learners a place for skill development.\nRecruitment|Help recruiters and candidates take part in the hiring process.'],
      ['strategy', 'Roles in the product', 'These are the roles confirmed for Boss Jobs. The considerations below are design hypotheses, not claims from user interviews.', 'personas', [
        ['Mentor', 'Career guidance', 'Supports a student or candidate', 'Offer guidance and help the person identify a useful next step.', 'The mentoring task can be obscured by learning or recruitment actions.', 'Keep the mentoring goal and agreed next step visible.'],
        ['Recruiter', 'Hiring', 'Reviews candidates for a role', 'Review candidate information in the context of a vacancy.', 'Learning activity and hiring evidence can be interpreted differently.', 'Keep the source and meaning of candidate information clear.'],
        ['Tutor', 'Learning', 'Supports a learner', 'Guide skill development and learning activity.', 'The learner’s goal may be separate from an active job application.', 'Make the learning task and progress easy to understand.'],
        ['Student / Candidate', 'Learning and hiring', 'Explores careers, learns or applies', 'Understand which action supports their current goal.', 'Multiple paths can make the immediate next step unclear.', 'Make the current goal and next action explicit.'],
      ].map(row => row.join('|')).join('\n')],
      ['validation', 'What I would validate', 'I would ask each role to complete a relevant task and explain what happens next. For students or candidates, I would check that learning and applying remain understandable as separate actions. For recruiters, I would check that candidate information is interpreted in the right context. No user research findings or outcome metrics are available to report here.', 'text', ''],
    ],
  },
  ascenra: {
    title: 'Ascenra · Enterprise and Consumer Connect',
    tagline: 'Designing Ascenra’s Enterprise module and Consumer Connect experiences for mobile and web.',
    platform: 'Enterprise module · Consumer Connect · Mobile and web',
    sections: [
      ['briefing', 'Enterprise workflows and consumer access', 'At Quantana, I work on Ascenra’s Enterprise module and Consumer Connect on mobile and web. The product scope includes consent, grievances, approvals, analytics and SDK interfaces. The work spans seven enterprise roles as well as the consumer-facing experiences.', 'text', ''],
      ['problem', 'Connect responsibilities across the product', 'The Enterprise module includes several roles with different responsibilities, while Consumer Connect gives people a mobile and web interface. The design challenge is to make responsibilities and request states clear across these connected parts of the product. This statement describes the design framing, not a documented research finding.', 'text', ''],
      ['strategy', 'Product scope', 'My work covers enterprise operations and the consumer-facing product.', 'cards', 'Enterprise module|Consent, grievance, approval, analytics and SDK interfaces.\nConsumer Connect|Mobile and web experiences for consumers.\nCross product continuity|Keep key terms and request context understandable between consumer and enterprise touchpoints.'],
      ['strategy', 'Enterprise module roles', 'The role sequence below follows the product structure. Role needs and design considerations are framed as working hypotheses, not user research findings.', 'personas', [
        ['System Admin', 'Enterprise', 'System level', 'Manage the system level of the product.', 'System and business level actions can be difficult to distinguish.', 'Make the active level and scope of an action clear.'],
        ['Business Admin', 'Enterprise', 'Business administration', 'Administer the business context.', 'A system level action and a business level action may have different reach.', 'Show the affected business and action scope.'],
        ['Business User', 'Enterprise', 'Business operations', 'Use the product for business tasks.', 'Approval and operational tasks may appear in the same workspace.', 'Make task ownership and next action clear.'],
        ['DPO', 'Enterprise', 'Data protection', 'Work in the DPO role.', 'Privacy work can require context from several product areas.', 'Keep relevant privacy context available at the point of action.'],
        ['Notice Approver', 'Enterprise', 'Notice approval', 'Review and approve notices.', 'The item and decision being approved need to be clear.', 'Show the notice and approval context together.'],
        ['Business Approver', 'Enterprise', 'Business approval', 'Review and approve business items.', 'The business impact of an approval may need context.', 'Make the item, consequence and decision explicit.'],
        ['Grievance', 'Enterprise', 'Grievance handling', 'Handle grievance work.', 'People need to distinguish a request’s current state from its resolution.', 'Use clear status and responsibility cues.'],
      ].map(row => row.join('|')).join('\n')],
      ['strategy', 'Consumer Connect', 'Consumer Connect includes both mobile and web. The same core terms and request context should remain recognizable across the two surfaces.', 'personas', [
        ['Consumer', 'Mobile app', 'Consumer access', 'Use the mobile experience to access Consumer Connect.', 'Status and next steps need to remain understandable on a small screen.', 'Keep request state and next action concise and clear.'],
        ['Consumer', 'Web app', 'Consumer access', 'Use the web experience to access Consumer Connect.', 'A person may move between web and mobile.', 'Keep key terms and request context consistent across surfaces.'],
      ].map(row => row.join('|')).join('\n')],
      ['validation', 'What I would validate', 'I would test whether each enterprise role can identify its responsibility and next action, and whether consumers can understand the same request context on mobile and web. I would include consent and grievance scenarios and check that approval roles can identify what they are approving. No outcome metrics or research findings are available to report here.', 'text', ''],
    ],
  },
  'sufal-bangla': {
    title: 'Sufal Bangla / Samriddha Bangla · Government of West Bengal',
    tagline: 'UX design for the administration, outlet and citizen applications, with initiative in development.',
    platform: 'Government of West Bengal · Admin, outlet and citizen apps',
    sections: [
      ['briefing', 'Three applications for one public service', 'For the Government of West Bengal, I designed the administration-level application, outlet app and customer or citizen app for Sufal Bangla / Samriddha Bangla. UX was my focus, and I also took the initiative in development for this work.', 'text', ''],
      ['problem', 'Design for three different contexts', 'The service includes an administration application, an outlet application and a customer or citizen application. Each interface serves a different audience. The design challenge is to give each audience an experience suited to its context while keeping the service recognizable across all three applications.', 'text', ''],
      ['strategy', 'Applications in scope', 'I designed the UX across the three applications and took initiative in development.', 'cards', 'Administration application|Designed for the administration level of the service.\nOutlet app|Designed for outlet use.\nCustomer / citizen app|Designed for people using the public facing service.'],
      ['strategy', 'People served by the applications', 'The descriptions here stay within the confirmed project scope. They do not add unverified workflows or research claims.', 'personas', [
        ['Administrator', 'Administration app', 'Administration level', 'Use the administration application for service administration.', 'The app needs to support an administration context distinct from outlet and citizen use.', 'Keep administration tasks and service context clear.'],
        ['Outlet user', 'Outlet app', 'Outlet level', 'Use the outlet application in the outlet context.', 'The outlet experience needs to be distinct from administration and citizen use.', 'Keep outlet tasks and local context clear.'],
        ['Customer / Citizen', 'Citizen app', 'Public facing', 'Use the customer or citizen application.', 'Public facing information needs to be clear to its audience.', 'Use direct labels and make the relevant next step easy to find.'],
      ].map(row => row.join('|')).join('\n')],
      ['validation', 'What I would validate', 'I would review the three applications with representatives of their intended audiences and check whether each can identify the purpose of the app and complete its core tasks. I would also review the handoffs between UX design and development. No research findings or outcome metrics are available to report here.', 'text', ''],
    ],
  },
}
