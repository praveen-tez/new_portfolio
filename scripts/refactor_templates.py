import os
import re

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
EXCLUDE_FILES = ['base.html']

def process_file(filepath):
    print(f"Processing {filepath}...")
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    if '{% extends' in content:
        print("Already templated!")
        return

    main_start = content.find('<main class="smoothscroll-wrapper">')
    if main_start != -1:
        main_start += len('<main class="smoothscroll-wrapper">')
    else:
        main_start = content.find('<main>')
        if main_start != -1:
             main_start += len('<main>')

    footer_start = content.find('<!-- ========== Footer ========== -->')
    if footer_start == -1:
        footer_start = content.find('<footer')
        
    if main_start == -1 or footer_start == -1:
        print(f"Failed to find main/footer in {filepath}")
        return
        
    main_content = content[main_start:footer_start].strip()

    title_match = re.search(r'<title>(.*?)</title>', content)
    title = title_match.group(1).strip() if title_match else ""

    extra_head = ""
    lines = content.split('\n')
    for line in lines:
        if '<link' in line and ('/css/case' in line or '/css/pages.css' in line or 'font-awesome' in line or 'remixicon' in line):
            extra_head += line.strip() + "\n"

    extra_scripts = ""
    script_start = content.find('<!-- ========== Scripts ========== -->')
    if script_start == -1:
        script_start = content.find('<script', footer_start)
        
    body_end = content.find('</body>')
    
    if script_start != -1 and body_end != -1:
        scripts_block = content[script_start:body_end]
        scripts_block = scripts_block.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.10.1/lottie.min.js"></script>', '')
        scripts_block = scripts_block.replace('<script src="https://unpkg.com/lottie-web@latest/build/player/lottie.min.js"></script>', '')
        scripts_block = scripts_block.replace('<script src="https://cdn.jsdelivr.net/npm/intl-tel-input@17/build/js/intlTelInput.min.js"></script>', '')
        scripts_block = scripts_block.replace('<script src="/js/script.js"></script>', '')
        scripts_block = scripts_block.replace('<script src="/js/ux-enhancements.js"></script>', '')
        scripts_block = scripts_block.replace('<!-- Vendor libs -->', '')
        scripts_block = scripts_block.replace('<!-- Site JS -->', '')
        scripts_block = scripts_block.replace('<!-- ========== Scripts ========== -->', '')
        
        # Remove empty lines
        extra_scripts = '\n'.join([l for l in scripts_block.split('\n') if l.strip()])

    new_content = "{% extends 'base.html' %}\n\n"
    if title and title != "Teja Praveen Alamanda | Senior UX/UI & Product Designer Portfolio":
        new_content += f"{{% block title %}}{title}{{% endblock %}}\n\n"
        
    if extra_head:
        new_content += "{% block extra_head %}\n" + extra_head.strip() + "\n{% endblock %}\n\n"
        
    new_content += "{% block content %}\n"
    new_content += main_content + "\n"
    new_content += "{% endblock %}\n\n"
    
    if extra_scripts:
        new_content += "{% block extra_scripts %}\n" + extra_scripts.strip() + "\n{% endblock %}\n"

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print(f"Successfully refactored {filepath}")


def main():
    html_files = []
    for root, dirs, files in os.walk(BASE_DIR):
        dirs[:] = [d for d in dirs if d not in ('node_modules', 'venv', '.git', 'config', 'portfolio')]
        for file in files:
            if file.endswith('.html') and file not in EXCLUDE_FILES:
                html_files.append(os.path.join(root, file))
                
    for filepath in html_files:
        process_file(filepath)

if __name__ == '__main__':
    main()
