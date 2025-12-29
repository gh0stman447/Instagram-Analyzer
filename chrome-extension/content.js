// === Instagram Username Extractor - Content Script ===
/* global chrome */

console.log('🔍 Instagram Analyzer - расширение загружено');

// Функция для извлечения имен пользователей
function extractUsernames() {
  const usernames = new Set();
  let foundCount = 0;

  // Стратегия 1: Поиск по атрибуту href
  const links = document.querySelectorAll('a[href^="/"][href$="/"]');
  links.forEach((link) => {
    const href = link.getAttribute('href');
    if (href && href !== '/') {
      const username = href.replace(/^\/|\/$/g, '');

      // Исключаем служебные страницы Instagram
      const excludedPages = [
        'explore',
        'reels',
        'direct',
        'accounts',
        'settings',
        'p',
        'tv',
        'stories',
        'live',
        'tagged',
        'saved',
        'guide',
        'channel',
      ];

      if (!excludedPages.includes(username) && username.length > 0 && !username.includes('/')) {
        usernames.add(username);
        foundCount++;
      }
    }
  });

  console.log(`Стратегия 1: найдено ${foundCount} имен через href`);

  // Стратегия 2: Поиск по тексту внутри ссылок
  let textFound = 0;
  const allLinks = document.querySelectorAll('a');
  allLinks.forEach((link) => {
    const text = link.textContent.trim();
    // Проверяем, что текст похож на username (только буквы, цифры, точки, подчеркивания)
    if (text && /^[a-zA-Z0-9._]+$/.test(text) && text.length > 0 && text.length < 31) {
      const excludedWords = ['Instagram', 'Follow', 'Following', 'Followers', 'Posts', 'IGTV', 'Reels', 'Tagged', 'Saved'];
      if (!excludedWords.includes(text)) {
        usernames.add(text);
        textFound++;
      }
    }
  });

  console.log(`Стратегия 2: найдено ${textFound} имен`);

  const result = Array.from(usernames).sort((a, b) => a.localeCompare(b));
  console.log(`Всего уникальных имен: ${result.length}`);

  return result;
}

// Функция для автоматической загрузки всех пользователей (требует ручной прокрутки)
async function loadAllUsers(progressCallback) {
  console.log('⏳ Начинаем загрузку пользователей...');
  console.log('📜 Прокрутите список вручную до конца, расширение будет автоматически собирать имена');

  let previousCount = 0;
  let stableAttempts = 0;
  const maxStableAttempts = 5;
  let totalAttempts = 0;
  const maxAttempts = 100;

  while (totalAttempts < maxAttempts && stableAttempts < maxStableAttempts) {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const currentCount = extractUsernames().length;
    totalAttempts++;

    console.log(`Попытка ${totalAttempts}: найдено ${currentCount} пользователей`);

    if (progressCallback) {
      progressCallback(totalAttempts, currentCount);
    }

    if (currentCount === previousCount) {
      stableAttempts++;
      console.log(`⚠️ Количество не изменилось (${stableAttempts}/${maxStableAttempts})`);
    } else {
      stableAttempts = 0;
      previousCount = currentCount;
    }

    // Если ничего не нашли за первые 3 попытки
    if (totalAttempts === 3 && currentCount === 0) {
      console.log('⚠️ Элементы не найдены. Убедитесь, что открыто модальное окно с подписками/подписчиками');
      break;
    }
  }

  if (stableAttempts >= maxStableAttempts) {
    console.log(`✅ Загрузка завершена: ${previousCount} пользователей`);
  } else {
    console.log(`⚠️ Достигнут лимит попыток (${totalAttempts})`);
  }

  return extractUsernames();
}

// Функция для сохранения в Chrome Storage
async function saveToStorage(usernames, key) {
  try {
    await chrome.storage.local.set({ [key]: usernames });
    console.log(`💾 Сохранено в Chrome Storage (${key}): ${usernames.length} имен`);
    return true;
  } catch (error) {
    console.error('Ошибка при сохранении:', error);
    return false;
  }
}

// Функция для загрузки из Chrome Storage
async function loadFromStorage(key) {
  try {
    const result = await chrome.storage.local.get(key);
    return result[key] || [];
  } catch (error) {
    console.error('Ошибка при загрузке:', error);
    return [];
  }
}

// Функция для сравнения двух списков
function compareLists(following, followers) {
  const followersSet = new Set(followers.map((u) => u.toLowerCase()));
  const nonReciprocal = following.filter((user) => !followersSet.has(user.toLowerCase()));

  console.log('📊 Результаты сравнения:');
  console.log(`Подписки: ${following.length}`);
  console.log(`Подписчики: ${followers.length}`);
  console.log(`Не взаимно: ${nonReciprocal.length}`);

  return nonReciprocal;
}

// Слушаем сообщения от popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractUsernames') {
    const usernames = extractUsernames();
    sendResponse({ usernames });
  } else if (request.action === 'loadAllUsers') {
    loadAllUsers().then((usernames) => {
      sendResponse({ usernames });
    });
    return true; // Асинхронный ответ
  }
});
