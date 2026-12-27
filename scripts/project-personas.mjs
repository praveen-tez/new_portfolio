// Role taxonomy and design hypotheses only. No fictional names or attributed research findings.
export const personas = {
  ascenra: [
    ['Enterprise module', [
      ['System Admin','Enterprise','System level','Manage the system level of the product.','System and business level actions can be difficult to distinguish.','Make the active level and scope of an action clear.'],
      ['Business Admin','Enterprise','Business administration','Administer the business context.','A system level action and a business level action may have different reach.','Show the affected business and action scope.'],
      ['Business User','Enterprise','Business operations','Use the product for business tasks.','Approval and operational tasks may appear in the same workspace.','Make task ownership and next action clear.'],
      ['DPO','Enterprise','Data protection','Work in the DPO role.','Privacy work can require context from several product areas.','Keep relevant privacy context available at the point of action.'],
      ['Notice Approver','Enterprise','Notice approval','Review and approve notices.','The item and decision being approved need to be clear.','Show the notice and approval context together.'],
      ['Business Approver','Enterprise','Business approval','Review and approve business items.','The business impact of an approval may need context.','Make the item, consequence and decision explicit.'],
      ['Grievance','Enterprise','Grievance handling','Handle grievance work.','People need to distinguish a request’s current state from its resolution.','Use clear status and responsibility cues.'],
    ]],
    ['Consumer Connect', [
      ['Consumer','Mobile app','Consumer access','Use Consumer Connect on mobile.','Status and next steps need to remain understandable on a small screen.','Keep request state and next action concise and clear.'],
      ['Consumer','Web app','Consumer access','Use Consumer Connect on web.','A person may move between web and mobile.','Keep key terms and request context consistent across surfaces.'],
    ]],
  ],
  'boss-jobs': [
    ['Boss Jobs', [
      ['Mentor','Career guidance','Supports a student or candidate','Offer guidance and help the person identify a useful next step.','The mentoring task can be obscured by learning or recruitment actions.','Keep the mentoring goal and agreed next step visible.'],
      ['Recruiter','Hiring','Reviews candidates for a role','Review candidate information in the context of a vacancy.','Learning activity and hiring evidence can be interpreted differently.','Keep the source and meaning of candidate information clear.'],
      ['Tutor','Learning','Supports a learner','Guide skill development and learning activity.','The learner’s goal may be separate from an active job application.','Make the learning task and progress easy to understand.'],
      ['Student / Candidate','Learning and hiring','Explores careers, learns or applies','Understand which action supports their current goal.','Multiple paths can make the immediate next step unclear.','Make the current goal and next action explicit.'],
    ]],
  ],
  charantra: [
    ['M&A', [
      ['Buyer','M&A','Acquisition side','Review an opportunity against acquisition criteria.','A match may not show which information is missing.','Keep match context and outstanding information visible.'],
      ['Seller','M&A','Business sale side','Prepare and share information with prospective buyers.','Preparation and disclosure may need different levels of visibility.','Make sharing state and audience clear.'],
    ]],
    ['Equity', [
      ['Investee','Equity','Fundraising side','Present a business seeking investment.','A funding opportunity can be confused with a sale listing.','Keep the funding intent explicit.'],
      ['Investor','Equity','Investment side','Review a business seeking capital.','A recommendation alone may not explain fit.','Present relevant deal context with the recommendation.'],
    ]],
    ['Advisory and administration', [
      ['Advisor','Advisory','Representing a party','Support a client through a transaction.','The represented party and transaction can change by mandate.','Keep client and transaction context visible.'],
      ['Admin','Platform administration','Multiple admin types','Use the administrative tools available to their admin type.','Different admin types can have different responsibilities.','Make role context and available actions clear.'],
    ]],
  ],
  'sufal-bangla': [
    ['Sufal Bangla / Samriddha Bangla', [
      ['Administrator','Administration app','Administration level','Use the administration application for service administration.','The app needs to support an administration context distinct from outlet and citizen use.','Keep administration tasks and service context clear.'],
      ['Outlet user','Outlet app','Outlet level','Use the outlet application in the outlet context.','The outlet experience needs to be distinct from administration and citizen use.','Keep outlet tasks and local context clear.'],
      ['Customer / Citizen','Citizen app','Public facing','Use the customer or citizen application.','Public facing information needs to be clear to its audience.','Use direct labels and make the relevant next step easy to find.'],
    ]],
  ],
}
