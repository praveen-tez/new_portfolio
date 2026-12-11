from django.db import migrations

GROUPS = [('Government', 'GovTech'), ('Farming', 'AgriTech'), ('Health', 'HealthCare, HealthTech'), ('Learning', 'EdTech'), ('Consumer and money', '')]


def add(apps, schema_editor):
    BoardGroup = apps.get_model('portfolio', 'BoardGroup')
    if not BoardGroup.objects.exists():
        for i, (name, categories) in enumerate(GROUPS, 1):
            BoardGroup.objects.create(name=name, categories=categories, order=i)


class Migration(migrations.Migration):
    dependencies = [('portfolio', '0028_board_group_page_menu')]
    operations = [migrations.RunPython(add, migrations.RunPython.noop)]
