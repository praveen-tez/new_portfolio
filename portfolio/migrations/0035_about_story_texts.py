from django.db import migrations

ROWS = [
    ('about.agent', 'Word above the code name', 'Agent'),
    ('about.codename', 'Code name', 'TEZ'),
    ('about.callme', 'Words before the code name', 'People call me'),
    ('about.role_label', 'Role label', 'Role'),
    ('about.base_label', 'City label', 'Base'),
    ('about.status_label', 'Availability label', 'Status'),
    ('about.card_contact', 'Contact button', 'Bring me a case'),
    ('about.card_resume', 'Résumé button', 'Read my résumé (PDF)'),
    ('about.title', 'First chapter heading', 'Who is Agent TEZ'),
    ('about.rule_heading', 'Quote heading', 'Agent’s creed'),
    ('about.end_heading', 'Closing heading', 'Have a problem nobody has cracked?'),
    ('about.end_text', 'Closing line', 'Tell me what happened. I will take it from there.'),
]


# Story chapters for the About page. Ordinary About sections: edit, reorder or delete them in the admin.
# Every figure here comes from the published case files.
CHAPTERS = [
    (5001, 'The cases', 'Where the work took me', -20, [
        ('Government files', '<p>For the iTamil Nadu Technology (iTNT) Hub I led product design on one digital home for Tamil Nadu’s deep-tech ecosystem. <b>Registrations went up 45% in four months</b> and onboarding time came down 35%.</p><p>For Naan Mudhalvan I designed the whole skill development platform from scratch, for students, educators and administrators.</p>'),
        ('Farm files', '<p>Agrihitha needed farmers to book services without the guesswork. Three connected apps and a website <b>cut booking time by 60%</b> and onboarded 15,000+ farmers in six months.</p><p>For FarmRobo I designed and built a tablet app so the team could fly its own drones instead of relying on third-party apps.</p>'),
        ('Files I opened myself', 'Some cases nobody handed me. ZORA is a travel app concept with AI itineraries you can edit. Zenny AI is a personal finance app with receipt scanning that I designed and built.'),
    ]),
    (5002, 'How I work a case', '', -10, [
        ('First, listen', 'I start with the request, the people and the stakes. Then I collect evidence: research, data and what users actually do, which is often different from what they say.'),
        ('Then, find the real problem', 'The first symptom is rarely the culprit. I look for patterns, state what the evidence proves, and only then form a hypothesis and a design direction.'),
        ('Close the file properly', 'I rebuild the flows and screens, prototype, test with users, hand over a documented solution and measure what changed.'),
    ]),
]


def add_chapters(apps):
    Section = apps.get_model('portfolio', 'AboutSection')
    Activity = apps.get_model('portfolio', 'AboutActivity')
    for pk, heading, subtitle, order, groups in CHAPTERS:
        section, made = Section.objects.get_or_create(id=pk, defaults={'heading': heading, 'subtitle': subtitle, 'order': order})
        if made:
            for i, (title, body) in enumerate(groups):
                Activity.objects.create(section=section, title=title, body=body, order=i)


def add(apps, schema_editor):
    add_chapters(apps)
    SiteText = apps.get_model('portfolio', 'SiteText')
    # High ids so they never collide with the ids in fixtures/site_content.json.
    for i, (key, label, value) in enumerate(ROWS):
        SiteText.objects.get_or_create(key=key, defaults={'id': 4000 + i, 'group': 'About page', 'label': label, 'value': value})


class Migration(migrations.Migration):
    dependencies = [('portfolio', '0034_look_fonts_colors')]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]
