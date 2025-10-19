#!/usr/bin/env python3
# -*- coding: utf-8 -*-

# Final comprehensive fix for all corrupted files

import re

files_to_fix = {
    'src/app/dashboard/page.tsx': [
        (b"'\xe2\x80\x81E}", b"'\xe6\x9c\xaa\xe8\xa8\xad\xe5\xae\x9a'"),  # '未設定'
        (b"'\xe2\x80\x81E} ", b"'\xe6\x9c\xaa\xe5\xae\x9a' "),  # '未定'
    ],
    'src/app/drill/DrillClient.tsx': [
        # Line breaks and syntax fixes
        (b'\xe9\x99\xa4\xe5\xa4\x96        if', b'\xe9\x99\xa4\xe5\xa4\x96\n        if'),  # 除外 + newline
    ],
    'src/app/pricing/page.tsx': [
        # Already fixed
    ],
}

def fix_file_binary(filepath, replacements):
    try:
        with open(filepath, 'rb') as f:
            content = f.read()

        original = content
        for old_bytes, new_bytes in replacements:
            content = content.replace(old_bytes, new_bytes)

        if content != original:
            with open(filepath, 'wb') as f:
                f.write(content)
            return True
        return False
    except Exception as e:
        print(f"Error fixing {filepath}: {e}")
        return False

fixed_count = 0
for filepath, replacements in files_to_fix.items():
    if replacements and fix_file_binary(filepath, replacements):
        print(f"Fixed: {filepath}")
        fixed_count += 1

print(f"\nTotal files fixed: {fixed_count}")
