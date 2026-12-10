from django.db import migrations

MAP = [('overview', 'briefing'), ('role', 'briefing'), ('challenge', 'problem'), ('goal', 'problem'), ('problem', 'problem'),
       ('research', 'evidence'), ('information architecture', 'analysis'), ('approach', 'strategy'), ('strategy', 'strategy'),
       ('wireframe', 'solution'), ('design', 'solution'), ('solution', 'solution'), ('prototype', 'validation'),
       ('testing', 'validation'), ('launch', 'report'), ('impact', 'outcomes'), ('decision', 'outcomes'),
       ('learning', 'outcomes'), ('takeaway', 'outcomes'), ('reflection', 'outcomes')]


def assign(apps, schema_editor):
    Block = apps.get_model('portfolio', 'ContentBlock')
    for cs_id in Block.objects.exclude(case_study=None).values_list('case_study', flat=True).distinct():
        cur = ''
        for b in Block.objects.filter(case_study=cs_id).order_by('order', 'id'):
            label = (b.nav_label or '').lower()
            if label:
                cur = next((st for key, st in MAP if key in label), cur)
            if b.enabled and cur and not b.stage:
                b.stage = cur
                b.save(update_fields=['stage'])


class Migration(migrations.Migration):
    dependencies = [('portfolio', '0022_bureau_stage_objective_timeline')]
    operations = [migrations.RunPython(assign, migrations.RunPython.noop)]
