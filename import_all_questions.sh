#!/bin/bash

echo "Importing all otsu4 question files..."

# Import all JSON files in data/ directory (excluding backup and missing-explanations)
for file in data/questions.otsu4.*.json; do
  if [[ "$file" == *"backup"* ]]; then
    continue
  fi

  echo ""
  echo "===================================="
  echo "Importing: $file"
  echo "===================================="
  npm run import:otsu4 -- "$file" otsu4 || true
done

echo ""
echo "All imports complete!"
echo ""
echo "Checking total questions in database..."
node check_questions.mjs
