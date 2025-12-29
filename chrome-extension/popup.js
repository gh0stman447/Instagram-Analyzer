// Popup script для Instagram Analyzer

document.addEventListener('DOMContentLoaded', async () => {
  const statusEl = document.getElementById('status');
  const statsEl = document.getElementById('stats');
  const followingCountEl = document.getElementById('followingCount');
  const followersCountEl = document.getElementById('followersCount');
  const loadingEl = document.getElementById('loading');

  // Проверяем текущую страницу
  async function checkCurrentPage() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url.includes('instagram.com')) {
      updateStatus('⚠️', 'Откройте Instagram');
      return null;
    }

    const path = new URL(tab.url).pathname;
    if (path.includes('/following')) {
      return 'following';
    } else if (path.includes('/followers')) {
      return 'followers';
    }
    return 'other';
  }

  // Обновляем статус
  function updateStatus(icon, text) {
    statusEl.innerHTML = `
      <div class="status-icon">${icon}</div>
      <div class="status-text">${text}</div>
    `;
  }

  // Загружаем статистику
  async function loadStats() {
    const result = await chrome.storage.local.get(['instagram_following', 'instagram_followers']);
    const following = result.instagram_following || [];
    const followers = result.instagram_followers || [];

    if (following.length > 0 || followers.length > 0) {
      statsEl.style.display = 'grid';
      followingCountEl.textContent = following.length;
      followersCountEl.textContent = followers.length;
    }
  }

  // Показываем/скрываем загрузку
  function setLoading(isLoading) {
    if (isLoading) {
      loadingEl.classList.add('active');
    } else {
      loadingEl.classList.remove('active');
    }
  }

  // Инициализация
  const pageType = await checkCurrentPage();

  if (pageType === 'following') {
    updateStatus('📱', 'Страница: Подписки');
  } else if (pageType === 'followers') {
    updateStatus('👥', 'Страница: Подписчики');
  } else if (pageType === 'other') {
    updateStatus('ℹ️', 'Перейдите в подписки/подписчики');
  }

  await loadStats();

  // Кнопка "Найти имена"
  document.getElementById('extractBtn').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url.includes('instagram.com')) {
      alert('Откройте Instagram!');
      return;
    }

    setLoading(true);

    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractUsernames' });
      setLoading(false);
      updateStatus('✅', `Найдено: ${response.usernames.length} имен`);

      // Показываем первые несколько имен
      if (response.usernames.length > 0) {
        const preview = response.usernames.slice(0, 5).join(', ');
        console.log('Найденные пользователи:', preview);
      }
    } catch (error) {
      setLoading(false);
      alert('Ошибка: ' + error.message);
    }
  });

  // Кнопка "Загрузить всех"
  document.getElementById('loadAllBtn').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url.includes('instagram.com')) {
      alert('Откройте Instagram!');
      return;
    }

    const pageType = await checkCurrentPage();
    if (pageType !== 'following' && pageType !== 'followers') {
      alert('Перейдите на страницу подписок или подписчиков!');
      return;
    }

    setLoading(true);
    updateStatus('⏳', 'Загрузка... Это займет время');

    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'loadAllUsers' });
      setLoading(false);

      // Автоматически сохраняем
      const key = pageType === 'following' ? 'instagram_following' : 'instagram_followers';
      await chrome.storage.local.set({ [key]: response.usernames });

      updateStatus('✅', `Загружено и сохранено: ${response.usernames.length}`);
      await loadStats();
    } catch (error) {
      setLoading(false);
      alert('Ошибка: ' + error.message);
    }
  });

  // Кнопка "Сравнить списки"
  document.getElementById('compareBtn').addEventListener('click', async () => {
    setLoading(true);

    const result = await chrome.storage.local.get(['instagram_following', 'instagram_followers']);
    const following = result.instagram_following || [];
    const followers = result.instagram_followers || [];

    setLoading(false);

    if (following.length === 0 || followers.length === 0) {
      alert('Сначала сохраните оба списка!\n\n1. Откройте страницу "Подписки"\n2. Нажмите "Загрузить всех"\n3. Откройте страницу "Подписчики"\n4. Нажмите "Загрузить всех"\n5. Нажмите "Сравнить списки"');
      return;
    }

    // Находим не взаимные подписки
    const followersSet = new Set(followers.map(u => u.toLowerCase()));
    const nonReciprocal = following.filter(user => !followersSet.has(user.toLowerCase()));

    // Показываем результат
    const message = `
📊 Результаты анализа:

Подписок: ${following.length}
Подписчиков: ${followers.length}
Не взаимных: ${nonReciprocal.length}

${nonReciprocal.length > 0 ? 'Список скопирован в буфер обмена!' : '🎉 Все подписки взаимны!'}
    `;

    alert(message.trim());

    // Отображаем список в popup
    const resultsList = document.getElementById('resultsList');
    const resultsCount = document.getElementById('resultsCount');
    const resultsContent = document.getElementById('resultsContent');

    if (nonReciprocal.length > 0) {
      resultsCount.textContent = nonReciprocal.length;
      resultsContent.innerHTML = nonReciprocal.map(username =>
        `<div class="result-item">${username}</div>`
      ).join('');
      resultsList.style.display = 'block';
    } else {
      resultsList.style.display = 'none';
    }

    // Копируем в буфер обмена
    if (nonReciprocal.length > 0) {
      const text = nonReciprocal.join('\n');
      navigator.clipboard.writeText(text);
      updateStatus('📋', `Скопировано: ${nonReciprocal.length} имен`);
    } else {
      updateStatus('🎉', 'Все подписки взаимны!');
    }
  });

  // Кнопка "Очистить данные"
  document.getElementById('clearBtn').addEventListener('click', async () => {
    if (confirm('Удалить все сохраненные данные?')) {
      await chrome.storage.local.clear();
      updateStatus('✅', 'Данные очищены');
      await loadStats();
    }
  });

  // Обновляем статистику каждые 2 секунды
  setInterval(loadStats, 2000);
});
