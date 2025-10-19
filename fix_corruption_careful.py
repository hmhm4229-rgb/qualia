#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os
import glob

# Specific corrupted patterns with their exact fixes
# These are based on the build errors and context
REPLACEMENTS = [
    # dashboard/page.tsx
    ("' E}", "'未設定'"),
    ("' E} ", "'未定' "),

    # DrillClient.tsx
    ('除外タグ�E�カンマ区刁E���E�E', '除外タグ（カンマ区切り）'),
    ('危険等紁E', '危険等級'),
    ('初紁E', '初級'),
    ('中紁E', '中級'),
    ('上紁E', '上級'),
    ('誤答�Eみ', '誤答のみ'),
    ('無料�Eランは', '無料プランは'),
    ('アチE�Eグレード', 'アップグレード'),
    ('学習できます、E', '学習できます。'),
    ('�E�オフライン保存！E', '（オフライン保存）'),
    ('アダプティブ�E顁E', 'アダプティブ学習'),
    ('フィードバチE��後�E状態判宁E', 'フィードバック後の状態判定'),
    ('前�E問題に戻めE', '前の問題に戻る'),
    ('プリセチE��', 'プリセット'),
    ('プリセチE��吁E', 'プリセット名'),
    ('保孁E', '保存'),
    ('誤答優允E', '誤答優先'),
    ('シーチE', 'シード'),
    ('制限なぁE', '制限なし'),
    ('直迁E日', '直近7日'),
    ('直迁E4日', '直近14日'),
    ('直迁E0日', '直近30日'),
    ('閉じめE', '閉じる'),
    ('戻めE', '戻る'),
    ('回筁E', '回答'),
    ('開始すめE', '開始する'),
    ('ÁE', '×'),

    # pricing/page.tsx
    (' / 朁E', ' / 月'),
    ("'含まれてぁE��ぁE", "'含まれています'"),
    ("'今すぐ�EじめめE", "'今すぐ始める'"),

    # MissionWidget.tsx
    ('質問数�E�目標！E', '質問数（目標）'),
    ('学習時間（�E�E�E', '学習時間（分）'),
    ('プラン�E�', 'プラン：'),
    ('上限�E�', '上限：'),
    ('啁E', '問'),
    ('こ�E設定で開姁E', 'この設定で開始'),

    # WeaknessCtas.tsx
    ('弱点チE�Eタがまだありません、E', '弱点データがまだありません。'),
    ('弱点Top3�E�EタチE�Eでドリル�E�E', '弱点Top3のデータでドリルする'),

    # Other common patterns
    ('設定��確認めE', '設定を確認する'),
    ('除夁E', '除外'),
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
fixed_files = []
for filepath in files_to_fix:
    if fix_file(filepath):
        print(f"Fixed: {filepath}")
        fixed_files.append(filepath)
        fixed_count += 1

print(f"\nTotal files fixed: {fixed_count}")
print(f"Files: {', '.join(fixed_files)}")
