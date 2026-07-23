import os
import re

directory = r'c:\Users\aparaziitha nitta\zoiko-digital\app'

# 1. Fix incorrect URLs
# 2. Fix nested Links like:
# <Link href="/something">
#   <Link href="/something" className="...">Text</Link>
# </Link>
# We will use regex to find `<Link ...> \n <Link ...> ... </Link> \n </Link>`

def fix_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        return

    original_content = content
    
    # Fix paths
    content = content.replace('href="/contact"', 'href="/help-support"')
    content = content.replace("href='/contact'", "href='/help-support'")
    content = content.replace('href="/services"', 'href="/services-solutions"')
    content = content.replace("href='/services'", "href='/services-solutions'")

    # Fix nested links
    # Pattern to match:
    # <Link[^>]*> (any whitespace) <Link([^>]*)>(.*?)</Link> (any whitespace) </Link>
    # We will replace it with just the inner link
    nested_link_pattern = re.compile(
        r'<Link[^>]*>\s*<Link([^>]*)>(.*?)</Link>\s*</Link>',
        re.IGNORECASE | re.DOTALL
    )
    
    def replacer(match):
        attrs = match.group(1)
        text = match.group(2)
        return f'<Link{attrs}>{text}</Link>'

    content = nested_link_pattern.sub(replacer, content)

    # Sometimes the outer link has the closing tag far away, or the inner link was already a Link.
    # Let's do a more robust regex for the specific error shown by the user:
    # <Link href="/partners-affiliations">
    #   <Link href="/partners-affiliations" className="...">Apply to Become a Partner</Link>
    # </Link>
    # The previous regex handles this exactly.

    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed {filepath}")

for root, _, files in os.walk(directory):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.jsx'):
            fix_file(os.path.join(root, file))
