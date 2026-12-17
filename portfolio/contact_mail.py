"""The email the site owner gets when someone sends the contact form. One design, worded by topic."""
import re

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string

# key: (label in the email, email heading, subject start, reply button, accent colour)
TOPICS = {
    'job': ('A full-time role', 'New role enquiry', 'Job enquiry', 'Reply about the role', '#d9b84a'),
    'freelance': ('Contract or freelance work', 'New contract brief', 'Freelance brief', 'Reply to the brief', '#d03a40'),
    'portfolio': ('Your portfolio or a case study', 'A note on your work', 'Portfolio note', 'Reply with thanks', '#d9b84a'),
    'hello': ('Just saying hello', 'Someone said hello', 'Hello', 'Say hello back', '#d9b84a'),
}
DEFAULT = ('General enquiry', 'New message', 'New message', 'Reply', '#d03a40')

# checked in this order; the first that matches wins
CLUES = (
    ('job', r'\b(hiring|full[ -]?time|job|position|vacancy|recruit\w*|interview|opening)\b'),
    ('freelance', r'\b(freelanc\w*|contract|budget|quote|consult\w*|our (project|app|website|product))\b'),
    ('portfolio', r'\b(portfolio|case stud(y|ies)|your (work|designs?|website|site))\b'),
)


def guess_topic(message):
    """Sort a message by its own words. Anything unclear gets the default email."""
    text = message.lower()
    for key, pattern in CLUES:
        if re.search(pattern, text):
            return key
    if len(text) < 120 and re.match(r'\s*(hi|hello|hey|namaste)\b', text):
        return 'hello'
    return ''


def send_notification(to, entry, topic, admin_url):
    """Email the owner. Pressing reply answers the person who wrote."""
    label, heading, subject, button, accent = TOPICS.get(topic, DEFAULT)
    name = ' '.join(entry.name.split())  # a line break would be rejected in an email header
    context = {
        'entry': entry, 'name': name, 'topic': topic if topic in TOPICS else '', 'label': label,
        'heading': heading, 'button': button, 'accent': accent, 'admin_url': admin_url,
        'subject': '%s from %s' % (subject, name),
        'message': entry.message,
    }
    mail = EmailMultiAlternatives(
        context['subject'], render_to_string('emails/contact.txt', context),
        settings.DEFAULT_FROM_EMAIL, [to], reply_to=[entry.email])
    mail.attach_alternative(render_to_string('emails/contact.html', context), 'text/html')
    mail.send()
