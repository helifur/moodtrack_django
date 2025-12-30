# Дневник настроения (Mood Diary)

Веб-приложение для отслеживания эмоционального состояния и настроения пользователей. Позволяет записывать ежедневные записи о настроении, анализировать эмоциональные паттерны и получать статистику за различные периоды времени.

Приложение состоит из Django REST API бэкенда и React фронтенда с поддержкой темного режима и адаптивным дизайном.

## Features

- 🔐 **Аутентификация и авторизация** — регистрация, вход через JWT токены
- 👤 **Управление профилем** — редактирование данных пользователя, загрузка аватара
- 📝 **Записи настроения** — создание записей с выбором настроения (счастливый, спокойный, грустный, злой, усталый), интенсивностью (1-10) и заметками
- 📊 **Статистика и аналитика** — визуализация настроения во времени, распределение эмоций, эмоциональные инсайты
- 📱 **Адаптивный дизайн** — полная поддержка мобильных устройств
- 🌙 **Темный режим** — переключение между светлой и темной темой
- 📈 **Интерактивные графики** — SVG графики с интерактивными элементами

## Tech Stack

### Backend
- **Python 3.x**
- **Django 6.0** — веб-фреймворк
- **Django REST Framework** — REST API
- **djangorestframework-simplejwt** — JWT аутентификация
- **django-cors-headers** — CORS поддержка
- **drf-spectacular** — автоматическая документация API
- **SQLite** — база данных (для разработки)

### Frontend
- **React 19** — UI библиотека
- **TypeScript** — типизация
- **React Router DOM** — маршрутизация
- **Vite** — сборщик и dev-сервер
- **CSS Variables** — темизация и стилизация

## Installation

### Предварительные требования

- Python 3.10+
- Node.js 18+
- npm или yarn

### Backend

1. **Клонируйте репозиторий:**
```bash
git clone <repository-url>
cd moodproject
```

2. **Создайте виртуальное окружение:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # На Windows: venv\Scripts\activate
```

3. **Установите зависимости:**
```bash
pip install -r requirements.txt
```

4. **Создайте файл `.env` в папке `backend/` в соответствии с example.env:**
```bash
cat example.env
```

5. **Выполните миграции:**
```bash
python manage.py makemigrations
python manage.py migrate
```

6. **Создайте суперпользователя:**
```bash
python manage.py createsuperuser
```

7. **Запустите сервер разработки:**
```bash
python manage.py runserver
```

Backend будет доступен по адресу: `http://localhost:8000`

### Frontend

1. **Перейдите в папку frontend:**
```bash
cd ../frontend
```

2. **Установите зависимости:**
```bash
npm install
```

3. **Запустите dev-сервер:**
```bash
npm run dev
```

Frontend будет доступен по адресу: `http://localhost:5173`

## API Documentation

API доступно по адресу: `http://localhost:8000/api/docs/` (Swagger UI)

### Основные эндпоинты:

#### Аутентификация
- `POST /api/v1/users/login/` — вход (получение JWT токенов)
- `POST /api/v1/users/token/refresh/` — обновление access токена
- `POST /api/v1/users/register/` — регистрация нового пользователя

#### Профиль пользователя
- `GET /api/v1/users/profile/me/` — получить текущий профиль
- `PATCH /api/v1/users/profile/me/` — обновить профиль (включая аватар)

#### Записи настроения
- `GET /api/v1/diary/entries/` — получить все записи текущего пользователя
- `POST /api/v1/diary/entries/` — создать новую запись
- `GET /api/v1/diary/entries/{id}/` — получить запись по ID
- `PATCH /api/v1/diary/entries/{id}/` — обновить запись
- `DELETE /api/v1/diary/entries/{id}/` — удалить запись

### Примеры запросов

**Регистрация:**
```bash
curl -X POST http://localhost:8000/api/v1/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "testpass123",
    "password_repeat": "testpass123",
    "first_name": "Test",
    "last_name": "User"
  }'
```

**Вход:**
```bash
curl -X POST http://localhost:8000/api/v1/users/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "testpass123"
  }'
```

**Создание записи настроения:**
```bash
curl -X POST http://localhost:8000/api/v1/diary/entries/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "mood": "happy",
    "intensity": 8,
    "notes": "Отличный день!"
  }'
```

## Screenshots

### Главная страница
*Страница для записи настроения с выбором эмоции, интенсивности и заметок*

### Страница записей
*Просмотр всех записей настроения с возможностью удаления*

### Статистика
*Графики настроения во времени и распределение эмоций*

### Профиль
*Управление профилем с возможностью загрузки аватара и редактирования данных*

### Темный режим
*Интерфейс в темном режиме*

## Database Schema

ER-диаграмма базы данных:

### Модели

**User** (наследуется от AbstractUser)
- `username` — имя пользователя
- `email` — электронная почта
- `first_name` — имя
- `last_name` — фамилия
- `bio` — биография
- `avatar` — аватар (изображение)

**MoodEntry**
- `user` — ForeignKey к User
- `mood` — выбор настроения (happy, calm, sad, angry, tired)
- `intensity` — интенсивность (1-10)
- `date` — дата записи (автоматически)
- `notes` — заметки (опционально)

### Компоненты:

1. **Браузер** — React приложение, обрабатывает UI и взаимодействие пользователя
2. **Frontend Server (Vite)** — dev-сервер для разработки, сборка для production
3. **Django Backend** — REST API сервер, обработка бизнес-логики
4. **SQLite Database** — хранение данных пользователей и записей настроения
5. **Media Storage** — файловая система для хранения аватаров

### Поток данных:

1. Пользователь взаимодействует с React интерфейсом
2. Frontend отправляет HTTP запросы к Django API
3. Django обрабатывает запросы, валидирует данные через сериализаторы
4. Django взаимодействует с базой данных через ORM
5. Ответ возвращается в формате JSON
6. Frontend обновляет UI на основе полученных данных

## Development

### Структура проекта

```
moodproject/
├── backend/              # Django приложение
│   ├── apps/
│   │   ├── diary/       # Приложение для записей настроения
│   │   └── users/       # Приложение для пользователей
│   ├── mooddiary/       # Настройки Django проекта
│   ├── manage.py
│   └── db.sqlite3
├── frontend/            # React приложение
│   ├── src/
│   │   ├── components/  # React компоненты
│   │   ├── contexts/    # React Context (Auth, Theme)
│   │   ├── pages/       # Страницы приложения
│   │   └── utils/       # Утилиты (API функции)
│   └── package.json
└── docs/                # Документация
    ├── er-diagram.png
    └── architecture.png
```

## License

См. файл [LICENSE](LICENSE)

## Author

Разработано в рамках учебного проекта.
