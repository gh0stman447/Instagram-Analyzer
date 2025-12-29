#!/bin/bash
# Скрипт для создания релиза расширения

VERSION="1.0"
OUTPUT_DIR="releases"
OUTPUT_FILE="instagram-analyzer-v${VERSION}.zip"

echo "📦 Создание релиза Instagram Analyzer v${VERSION}..."

# Создаем папку для релизов
mkdir -p "$OUTPUT_DIR"

# Удаляем старый архив если есть
rm -f "$OUTPUT_DIR/$OUTPUT_FILE"

# Переходим в папку расширения
cd chrome-extension

# Создаем ZIP архив (исключаем ненужные файлы)
zip -r "../$OUTPUT_DIR/$OUTPUT_FILE" . \
  -x "*.DS_Store" \
  -x "node_modules/*" \
  -x ".git/*" \
  -x "*.md"

cd ..

echo "✅ Релиз создан: $OUTPUT_DIR/$OUTPUT_FILE"
echo ""
echo "📝 Следующие шаги:"
echo "1. Загрузите $OUTPUT_FILE на GitHub Releases"
echo "2. Или отправьте пользователям для ручной установки"
echo "3. Или загрузите в Chrome Web Store Developer Dashboard"
