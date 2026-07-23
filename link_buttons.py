import os
import re

URL_MAPPING = {
    'Start Your Project': '/contact',
    'Get a quote': '/contact',
    'Talk to us': '/contact',
    'Contact sales': '/contact',
    'Talk to Sales': '/contact',
    'Contact Support': '/help-support',
    'Apply Now': '/carrers',
    'Search Careers': '/carrers',
    'Search Jobs': '/carrers',
    'Learn More': '/about',
    'Discover': '/about',
    'View Solutions': '/services-solutions',
    'Read Full Case Study': '/case-studies',
    'Read Case Study': '/case-studies',
    'Start Your Digital Journey': '/services-solutions',
    'Book 1:1 Session': '/request-a-demo',
    'Register': '/request-a-demo',
    'Apply to Become a Partner': '/partners-affiliations',
    'Start selling': '/services'
}

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        print(f"Could not read {filepath}: {e}")
        return

    modified = False

    for text, url in URL_MAPPING.items():
        escaped_text = re.escape(text)
        # Match button with the exact text (ignoring leading/trailing whitespace)
        pattern = re.compile(r'<button([^>]*)>\s*(' + escaped_text + r')\s*</button>', re.IGNORECASE)
        
        def replacer(match):
            attrs = match.group(1)
            btn_text = match.group(2)
            
            if 'className="' in attrs:
                # Add flex centering classes if not present to mimic <button> behavior
                if 'flex' not in attrs or 'justify-center' not in attrs:
                    attrs = re.sub(r'className="([^"]*)"', r'className="\1 flex items-center justify-center"', attrs)
            elif "className='" in attrs:
                if 'flex' not in attrs or 'justify-center' not in attrs:
                    attrs = re.sub(r"className='([^']*)'", r"className='\1 flex items-center justify-center'", attrs)
            else:
                attrs += ' className="flex items-center justify-center"'
                
            return f'<Link href="{url}"{attrs}>{btn_text}</Link>'

        new_content, count = pattern.subn(replacer, content)
        if count > 0:
            content = new_content
            modified = True

    if modified:
        if 'import Link' not in content:
            import_statement = 'import Link from "next/link";\n'
            
            last_import_match = list(re.finditer(r'^import .*?$', content, re.MULTILINE))
            if last_import_match:
                insert_pos = last_import_match[-1].end()
                content = content[:insert_pos] + '\n' + import_statement + content[insert_pos:]
            else:
                use_client_match = re.search(r'^["\']use client["\'];?\s*$', content, re.MULTILINE)
                if use_client_match:
                    insert_pos = use_client_match.end()
                    content = content[:insert_pos] + '\n' + import_statement + content[insert_pos:]
                else:
                    content = import_statement + content

        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"Updated {filepath}")
        except Exception as e:
            print(f"Could not write {filepath}: {e}")

directory = r'c:\Users\aparaziitha nitta\zoiko-digital\app'
for root, _, files in os.walk(directory):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.jsx'):
            process_file(os.path.join(root, file))
