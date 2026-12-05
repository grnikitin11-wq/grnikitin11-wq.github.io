// === НАСТРОЙКА ===
// Замените на свой репозиторий
const REPO = "grnikitin11-wq/grnikitin11-wq.github.io";

// Список подтверждённых авторов (показывается галочка)
const VERIFIED_AUTHORS = ["admin", "moderator"];

// Загрузка новостей
async function loadNews() {
  try {
    const res = await fetch("news.json?t=" + Date.now()); // cache bust
    const news = await res.json();
    renderNews(news);
  } catch (err) {
    document.getElementById("news-feed").innerHTML =
      "<p>Не удалось загрузить новости.</p>";
    console.error(err);
  }
}

// Отрисовка
function renderNews(newsList) {
  const feed = document.getElementById("news-feed");
  feed.innerHTML = "";

  // Сортировка: новые сверху
  newsList.sort((a, b) => new Date(b.date) - new Date(a.date));

  newsList.forEach(news => {
    const card = document.createElement("article");
    card.className = "news-card";

    const isVerified = news.verified || VERIFIED_AUTHORS.includes(news.author);
    const badge = isVerified
      ? '<span class="verified" title="Проверенный автор">✔</span>'
      : "";

    const commentsHTML = (news.comments || [])
      .map(c => `<div class="comment"><b>${escapeHtml(c.author)}</b>: ${escapeHtml(c.text)}</div>`)
      .join("") || "<p style='font-size:.85rem;color:#64748b'>Пока нет комментариев</p>";

    card.innerHTML = `
      ${news.image ? `<img src="${escapeHtml(news.image)}" alt="" loading="lazy" onerror="this.style.display='none'">` : ""}
      <div class="news-body">
        <div class="news-meta">
          <span>${escapeHtml(news.author)} ${badge}</span>
          <span>·</span>
          <span>${escapeHtml(news.date)}</span>
        </div>
        <h3>${escapeHtml(news.title)}</h3>
        <p>${escapeHtml(news.text)}</p>

        <div class="comments">
          <h4>💬 Комментарии (${(news.comments || []).length})</h4>
          <div class="comment-list">${commentsHTML}</div>
          <div class="comment-form">
            <input type="text" placeholder="Ваш комментарий..." data-id="${news.id}">
            <button data-id="${news.id}">Отправить</button>
          </div>
        </div>
      </div>
    `;

    feed.appendChild(card);
  });

  // Обработчики комментариев
  document.querySelectorAll(".comment-form button").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const input = btn.previousElementSibling;
      const text = input.value.trim();
      if (!text) return;
      // Комментарии отправляются как Issue (тот же механизм модерации)
      openGitHubIssue({
        title: `[Комментарий] к новости #${id}`,
        body: `Новость: #${id}\n\nКомментарий:\n${text}\n\nАвтор: (укажите свой GitHub)`
      });
      input.value = "";
    });
  });
}

// === Отправка новости через GitHub Issues (модерация) ===
function openGitHubIssue({ title, body }) {
  const url = `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}&labels=moderation`;
  window.open(url, "_blank");
}

// Форма
document.getElementById("news-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("title").value.trim();
  const text = document.getElementById("text").value.trim();
  const image = document.getElementById("image").value.trim();
  const author = document.getElementById("author").value.trim();

  if (!title || !text || !author) return;

  const issueTitle = `[Новость] ${title}`;
  const issueBody =
`**Автор:** ${author}
**Заголовок:** ${title}

**Текст:**
${text}

**Картинка:** ${image || "нет"}

---
_Заявка отправлена через форму сайта. Требуется модерация._`;

  openGitHubIssue({ title: issueTitle, body: issueBody });

  document.getElementById("form-status").textContent =
    "✅ Открылось окно GitHub. Создайте Issue — после одобрения новость появится на сайте.";

  e.target.reset();
});

// Защита от XSS
function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

loadNews();
