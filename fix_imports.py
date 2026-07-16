import os

files_to_fix = [
    r'c:\Users\aparaziitha nitta\zoiko-digital\app\case-studies\case.tsx',
    r'c:\Users\aparaziitha nitta\zoiko-digital\app\Compliance1\Compliance1Client.tsx',
    r'c:\Users\aparaziitha nitta\zoiko-digital\app\help-support\help.tsx',
    r'c:\Users\aparaziitha nitta\zoiko-digital\app\investor-relations\page.tsx',
    r'c:\Users\aparaziitha nitta\zoiko-digital\app\Technical-docs\technical-docs.tsx',
    r'c:\Users\aparaziitha nitta\zoiko-digital\app\white-paper\white.tsx'
]

for filepath in files_to_fix:
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()

        # Remove the misplaced import Link
        new_content = content.replace('import Link from "next/link";\n', '')
        
        if new_content == content:
            new_content = content.replace('import Link from "next/link";', '')

        # Now prepend it properly
        if '"use client"' in new_content:
            new_content = new_content.replace('"use client";', '"use client";\nimport Link from "next/link";')
        elif "'use client'" in new_content:
            new_content = new_content.replace("'use client';", "'use client';\nimport Link from \"next/link\";")
        elif '"use client"\n' in new_content:
            new_content = new_content.replace('"use client"\n', '"use client"\nimport Link from "next/link";\n')
        else:
            new_content = 'import Link from "next/link";\n' + new_content

        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Fixed {filepath}")
    except Exception as e:
        print(f"Error on {filepath}: {e}")
