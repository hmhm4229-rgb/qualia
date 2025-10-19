#!/usr/bin/env python3
# -*- coding: utf-8 -*-

# Fix dashboard/page.tsx
with open('src/app/dashboard/page.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Fix line 186 (index 185)
lines[185] = "      <div className=\"text-sm text-muted-foreground\">受験日: {me.examDate ? new Date(me.examDate).toLocaleDateString('ja-JP') : '未設定'}</div>\n"

# Fix line 187 (index 186)
lines[186] = "      <div className=\"text-lg font-semibold mt-1\">試験まで {typeof me.daysLeft==='number' ? `残り ${me.daysLeft} 日` : '未定'} </div>\n"

with open('src/app/dashboard/page.tsx', 'w', encoding='utf-8', newline='') as f:
    f.writelines(lines)

print('Fixed dashboard/page.tsx lines 186-187')

# Fix DrillClient.tsx
with open('src/app/drill/DrillClient.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix multiple corrupted strings
replacements = [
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
    ('直迁E', '直近7'),
    ('直迁E4', '直近14'),
    ('直迁E0', '直近30'),
    ('含まれてぁE��ぁE', '含まれています'),
    ('�EじめめE', '始める'),
    ('閉じめE', '閉じる'),
    ('戻めE', '戻る'),
    ('回筁E', '回答'),
    ('開始すめE', '開始する'),
    ('ÁE', '×'),
]

for old, new in replacements:
    content = content.replace(old, new)

with open('src/app/drill/DrillClient.tsx', 'w', encoding='utf-8', newline='') as f:
    f.write(content)

print('Fixed DrillClient.tsx')

print('All files fixed!')
