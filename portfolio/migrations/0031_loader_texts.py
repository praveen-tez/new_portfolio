from django.db import migrations

ROWS = [('loader.looking', 'Before the scan starts', 'Align your eye'), ('loader.scanning', 'While it scans', 'Verifying identity'),
        ('loader.found', 'When the scan is done', 'Access granted'), ('loader.skip', 'Skip button', 'Skip')]


def add(apps, schema_editor):
    SiteText = apps.get_model('portfolio', 'SiteText')
    # High ids so they never collide with the ids in fixtures/site_content.json.
    for i, (key, label, value) in enumerate(ROWS):
        SiteText.objects.get_or_create(key=key, defaults={'id': 3000 + i, 'group': 'Opening scan', 'label': label, 'value': value})


class Migration(migrations.Migration):
    dependencies = [('portfolio', '0030_label_texts')]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]
