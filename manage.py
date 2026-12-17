#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import sys

# --- Auto-activate virtual environment ---
venv_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'venv')
if os.path.exists(venv_path) and not sys.prefix.startswith(venv_path):
    python_executable = os.path.join(venv_path, 'bin', 'python')
    if os.path.exists(python_executable):
        os.execv(python_executable, [python_executable] + sys.argv)
# ---------------------------------------

def main():
    """Run administrative tasks."""
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
