#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os
import glob

# Common corrupted patterns and their fixes
REPLACEMENTS = [
    # Common corrupted endings
    ('�E', ''),  # Generic corruption cleanup
    ('紁E', '級'),
    ('朁E', '月'),
    ('啁E', '問'),
    ('�Eみ', 'のみ'),
    ('�Eラン', 'プラン'),
    ('チE�E', 'データ'),
    ('タチE�E', 'タグ'),
    ('アチE�E', 'アップ'),
    ('�E顁E', '学習'),
    ('バチE��', 'バック'),
    ('セチE��', 'セッション'),
    ('リセチE��', 'リセット'),
    ('プリセチE��', 'プリセット'),
    ('シーチE', 'シード'),
    ('優允E', '優先'),
    ('保孁E', '保存'),
    ('なぁE', 'なし'),
    ('迁E', '近'),
    ('除夁E', '除外'),
    ('顁E', '学習'),
    ('宁E', '定'),
    ('刁E', '切'),
    ('吁E', '名'),
    ('開姁E', '開始'),
    ('判宁E', '判定'),
    ('めE', 'る'),
    ('ぁE', 'い'),
    ('筁E', '答'),
    ('��', ''),
    ('、E', '。'),
    ('ÁE', '×'),
    ('�E�', '（'),
    ('！E', '）'),
    ('�E�E�E', '分）'),
]

def fix_file(filepath):
    """Fix corrupted characters in a file"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()

        original = content
        for old, new in REPLACEMENTS:
            content = content.replace(old, new)

        if content != original:
            with open(filepath, 'w', encoding='utf-8', newline='') as f:
                f.write(content)
            return True
        return False
    except Exception as e:
        print(f"Error fixing {filepath}: {e}")
        return False

# Find all TypeScript/JavaScript files in src
files_to_fix = []
for ext in ['*.ts', '*.tsx', '*.js', '*.jsx']:
    files_to_fix.extend(glob.glob(f'src/**/{ext}', recursive=True))

fixed_count = 0
for filepath in files_to_fix:
    if fix_file(filepath):
        print(f"Fixed: {filepath}")
        fixed_count += 1

print(f"\nTotal files fixed: {fixed_count}")
