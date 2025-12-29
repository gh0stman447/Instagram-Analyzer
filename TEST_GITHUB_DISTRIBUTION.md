# 🧪 Тестирование распространения через GitHub

## Шаг 1: Добавьте файлы в git

```bash
cd /Users/olegmalygin/Documents/Proga/myProjects/instagram-analyzer

# Добавьте все файлы
git add .

# Создайте коммит
git commit -m "Initial release v1.0"
```

## Шаг 2: Создайте репозиторий на GitHub

1. Перейдите на https://github.com
2. Нажмите "New repository" (зеленая кнопка)
3. Заполните:
   - Repository name: `instagram-analyzer`
   - Description: `Chrome extension for Instagram followers/following analysis`
   - Public или Private (на ваш выбор)
4. **НЕ** создавайте README, .gitignore (у вас уже есть)
5. Нажмите "Create repository"

## Шаг 3: Свяжите локальный репозиторий с GitHub

GitHub покажет команды, выполните их:

```bash
git remote add origin https://github.com/ВАШ_USERNAME/instagram-analyzer.git
git branch -M main
git push -u origin main
```

Замените `ВАШ_USERNAME` на ваш GitHub username.

## Шаг 4: Создайте Release

1. На странице репозитория перейдите в **"Releases"** (справа)
2. Нажмите **"Create a new release"**
3. Заполните:
   - **Tag version**: `v1.0`
   - **Release title**: `Instagram Analyzer v1.0 - Initial Release`
   - **Description**:
     ```markdown
     # 📊 Instagram Analyzer v1.0
     
     Первый релиз Chrome расширения для анализа подписок в Instagram.
     
     ## ✨ Возможности
     - Извлечение списка подписок
     - Извлечение списка подписчиков
     - Сравнение и поиск не взаимных подписок
     - Красивый интерфейс
     
     ## 📥 Установка
     1. Скачайте `instagram-analyzer-v1.0.zip` ниже
     2. Распакуйте архив
     3. Откройте Chrome: `chrome://extensions/`
     4. Включите "Режим разработчика"
     5. "Загрузить распакованное расширение"
     6. Выберите папку `chrome-extension`
     
     Подробная инструкция: [INSTALL.md](../INSTALL.md)
     ```
4. **Прикрепите файл**: перетащите `releases/instagram-analyzer-v1.0.zip`
5. Нажмите **"Publish release"**

## Шаг 5: Протестируйте скачивание

### Вариант А: Скачайте как обычный пользователь

1. Откройте репозиторий в режиме инкогнито (или попросите друга)
2. Перейдите в Releases
3. Скачайте ZIP файл
4. Следуйте инструкции по установке
5. Проверьте что расширение работает

### Вариант Б: Поделитесь ссылкой

```
https://github.com/ВАШ_USERNAME/instagram-analyzer/releases
```

Отправьте эту ссылку другу для теста.

## ✅ Что вы протестируете:

1. ✅ **Процесс скачивания** - насколько удобно пользователю
2. ✅ **Инструкции** - понятны ли они
3. ✅ **ZIP архив** - распаковывается ли, все ли файлы на месте
4. ✅ **Установка** - работает ли в Chrome
5. ✅ **Функциональность** - работает ли расширение после установки

## 🔄 Обновление релиза

Если нужно выпустить новую версию:

```bash
# 1. Внесите изменения в код
# 2. Обновите версию в build-release.sh (VERSION="1.1")
# 3. Пересоберите релиз
./build-release.sh

# 4. Закоммитьте изменения
git add .
git commit -m "Release v1.1"
git push

# 5. Создайте новый Release на GitHub
# Tag: v1.1
# Прикрепите новый ZIP файл
```

## 📊 Структура проекта (финальная)

```
instagram-analyzer/
├── .git/                      # Git репозиторий
├── .gitignore                 # Игнорируемые файлы
├── README.md                  # Главный README
├── INSTALL.md                 # Инструкция по установке
├── DISTRIBUTION.md            # Руководство по распространению
├── build-release.sh           # Скрипт сборки
├── chrome-extension/          # Расширение
│   ├── manifest.json
│   ├── content.js
│   ├── popup.html
│   ├── popup.js
│   ├── icons/
│   │   ├── icon16.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   ├── QUICK_INSTALL.txt
│   └── README.md
└── releases/                  # Релизы
    └── instagram-analyzer-v1.0.zip
```

Всё готово к распространению! 🚀
