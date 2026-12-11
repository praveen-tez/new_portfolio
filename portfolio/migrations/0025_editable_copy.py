from django.db import migrations

ROWS = [
    ('hero.board_button', 'Homepage', 'Top button: case board', 'See the case board'),
    ('hero.hire_button', 'Homepage', 'Top button: hire me', 'Hire me'),
    ('hero.resume_button', 'Homepage', 'Top button: resume', 'Resume (PDF)'),
    ('hero.scan_label', 'Homepage', 'Fingerprint scan label', 'Identity confirmed'),
    ('home.archive_link', 'Homepage', 'Link to all projects', 'Open the full archive'),
    ('modal.intro', 'Closing banner', 'Pop-up contact form intro', 'Hiring, or have a product that needs a sharper experience? Tell me where you are.'),
    ('board.title', 'Investigation board', 'Board title', 'Investigation board'),
    ('board.help', 'Investigation board', 'Board help line', 'Point to trace a connection. Select a case to open its file.'),
    ('board.role', 'Investigation board', 'Label under your photo', 'Lead investigator'),
    ('method.heading', 'Method steps', 'Section heading', 'How every case runs'),
    ('method.intro', 'Method steps', 'Section intro', 'Ten steps from the first call to the final result. Case reports are filed under these headings.'),
    ('method.briefing', 'Method steps', 'Step 01', 'Understand the request, the people and the stakes.'),
    ('method.evidence', 'Method steps', 'Step 02', 'Gather research, data and what users actually do.'),
    ('method.problem', 'Method steps', 'Step 03', 'Name the real problem, not the first symptom.'),
    ('method.analysis', 'Method steps', 'Step 04', 'Look for patterns across the evidence.'),
    ('method.findings', 'Method steps', 'Step 05', 'State what the evidence proves.'),
    ('method.strategy', 'Method steps', 'Step 06', 'Form a hypothesis and a design direction.'),
    ('method.solution', 'Method steps', 'Step 07', 'Design the flows, screens and system.'),
    ('method.validation', 'Method steps', 'Step 08', 'Prototype and test it with users.'),
    ('method.report', 'Method steps', 'Step 09', 'Hand over the final, documented solution.'),
    ('method.outcomes', 'Method steps', 'Step 10', 'Measure results and record what I learned.'),
    ('works.closing', 'Works', 'Closing question', 'Have a problem worth investigating?'),
    ('works.closing_button', 'Works', 'Closing button', 'Open a conversation'),
    ('profile.location', 'Contact', 'Based in', 'Visakhapatnam, India'),
    ('contact.note', 'Contact', 'Handwritten note', 'replies are personal, not automated'),
    ('contact.form_intro', 'Contact', 'Form intro', 'A few lines about the product and the problem is plenty.'),
    ('profile.city', 'About', 'City under your name', 'Visakhapatnam'),
    ('thanks.heading', 'Thank you page', 'Heading', 'Received. <em>I’ll reply personally.</em>'),
    ('thanks.text', 'Thank you page', 'Text', 'Your message is in my inbox. Expect an answer from me, not an auto-responder.'),
]


def add_rows(apps, schema_editor):
    SiteText = apps.get_model('portfolio', 'SiteText')
    # High ids so they never collide with the ids in fixtures/site_content.json.
    for i, (key, group, label, value) in enumerate(ROWS):
        SiteText.objects.get_or_create(key=key, defaults={'id': 1000 + i, 'group': group, 'label': label, 'value': value})


class Migration(migrations.Migration):
    dependencies = [('portfolio', '0024_show_on_board')]
    operations = [migrations.RunPython(add_rows, migrations.RunPython.noop)]
