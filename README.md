# 🛡️ SafeSchool — Disaster Preparedness System

A full-stack web application for educational institutions to manage disaster preparedness through learning modules, drills, quizzes, emergency guides, and notifications.

---

## 📁 Project Structure

```
disaster-prep/
├── backend/                        # Django REST API
│   ├── disaster_prep/              # Project config
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── users/                      # Auth + user management
│   │   ├── models.py               # Custom User model
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── management/commands/seed_data.py
│   ├── modules/                    # Disaster learning modules
│   ├── drills/                     # Drill management
│   ├── quizzes/                    # Quiz & assessment
│   ├── notifications/              # Alerts + FCM (mocked)
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/                       # React SPA
    ├── public/index.html
    └── src/
        ├── App.js                  # Routes + auth guards
        ├── index.js
        ├── styles.css
        ├── context/
        │   └── AuthContext.js      # Global auth state
        ├── services/
        │   └── api.js              # Axios + all API calls
        ├── pages/
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── DashboardPage.js
        │   ├── ModulesPage.js
        │   ├── ModuleDetailPage.js
        │   ├── DrillsPage.js
        │   ├── QuizzesPage.js
        │   ├── QuizAttemptPage.js
        │   ├── EmergencyGuidePage.js
        │   ├── AdminPage.js
        │   └── NotFoundPage.js
        └── components/
            ├── common/Layout.js
            └── notifications/NotificationBell.js
```

---

## 🗄️ Database Schema

### users_user
| Column       | Type         | Notes                        |
|-------------|--------------|------------------------------|
| id          | BIGINT PK    |                              |
| username    | VARCHAR(150) | unique                       |
| email       | VARCHAR(254) |                              |
| first_name  | VARCHAR(150) |                              |
| last_name   | VARCHAR(150) |                              |
| role        | VARCHAR(10)  | student / teacher / admin    |
| institution | VARCHAR(200) |                              |
| phone       | VARCHAR(20)  |                              |
| fcm_token   | TEXT         | Firebase push token          |
| password    | VARCHAR(128) | bcrypt hashed                |
| created_at  | TIMESTAMP    |                              |

### modules_disastermodule
| Column        | Type         | Notes                              |
|---------------|--------------|------------------------------------|
| id            | BIGINT PK    |                                    |
| title         | VARCHAR(300) |                                    |
| description   | TEXT         |                                    |
| content       | TEXT         |                                    |
| video_url     | URL          |                                    |
| disaster_type | VARCHAR(20)  | earthquake/fire/flood/chemical/general |
| created_by_id | FK → users   |                                    |
| is_active     | BOOLEAN      |                                    |
| order         | INTEGER      |                                    |
| created_at    | TIMESTAMP    |                                    |

### modules_moduleview
| Column     | Type      | Notes             |
|------------|-----------|-------------------|
| id         | BIGINT PK |                   |
| user_id    | FK → user |                   |
| module_id  | FK → module |                 |
| completed  | BOOLEAN   |                   |
| viewed_at  | TIMESTAMP |                   |

### drills_drill
| Column            | Type         | Notes                                      |
|-------------------|--------------|--------------------------------------------|
| id                | BIGINT PK    |                                            |
| title             | VARCHAR(300) |                                            |
| description       | TEXT         |                                            |
| drill_type        | VARCHAR(20)  | evacuation/fire/earthquake/lockdown/chemical |
| status            | VARCHAR(15)  | scheduled/active/completed/cancelled       |
| scheduled_at      | TIMESTAMP    |                                            |
| duration_minutes  | INTEGER      |                                            |
| location          | VARCHAR(300) |                                            |
| instructions      | TEXT         |                                            |
| created_by_id     | FK → user    |                                            |

### drills_drillparticipation
| Column       | Type      | Notes        |
|--------------|-----------|--------------|
| id           | BIGINT PK |              |
| drill_id     | FK → drill |             |
| user_id      | FK → user |              |
| joined_at    | TIMESTAMP |              |
| completed    | BOOLEAN   |              |
| completed_at | TIMESTAMP | nullable     |
| notes        | TEXT      |              |

### quizzes_quiz
| Column              | Type         | Notes     |
|---------------------|--------------|-----------|
| id                  | BIGINT PK    |           |
| title               | VARCHAR(300) |           |
| description         | TEXT         |           |
| disaster_type       | VARCHAR(20)  |           |
| time_limit_minutes  | INTEGER      | 0 = none  |
| passing_score       | INTEGER      | %         |
| is_active           | BOOLEAN      |           |
| created_by_id       | FK → user    |           |

### quizzes_question
| Column   | Type      | Notes |
|----------|-----------|-------|
| id       | BIGINT PK |       |
| quiz_id  | FK → quiz |       |
| text     | TEXT      |       |
| order    | INTEGER   |       |
| points   | INTEGER   |       |

### quizzes_answer
| Column      | Type         | Notes          |
|-------------|--------------|----------------|
| id          | BIGINT PK    |                |
| question_id | FK → question |               |
| text        | VARCHAR(500) |                |
| is_correct  | BOOLEAN      |                |

### quizzes_score
| Column       | Type      | Notes                 |
|--------------|-----------|-----------------------|
| id           | BIGINT PK |                       |
| quiz_id      | FK → quiz |                       |
| user_id      | FK → user |                       |
| raw_score    | INTEGER   |                       |
| max_score    | INTEGER   |                       |
| percentage   | FLOAT     |                       |
| passed       | BOOLEAN   |                       |
| answers_data | JSON      | per-question snapshot |
| attempted_at | TIMESTAMP |                       |

### notifications_notification
| Column            | Type         | Notes                    |
|-------------------|--------------|--------------------------|
| id                | BIGINT PK    |                          |
| title             | VARCHAR(300) |                          |
| body              | TEXT         |                          |
| notification_type | VARCHAR(15)  | alert/drill/quiz/module/general |
| target_role       | VARCHAR(10)  | all/student/teacher/admin |
| is_emergency      | BOOLEAN      |                          |
| created_by_id     | FK → user    |                          |
| created_at        | TIMESTAMP    |                          |

### notifications_usernotification
| Column           | Type              | Notes |
|------------------|-------------------|-------|
| id               | BIGINT PK         |       |
| notification_id  | FK → notification |       |
| user_id          | FK → user         |       |
| is_read          | BOOLEAN           |       |
| read_at          | TIMESTAMP         |       |

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint                    | Access | Description           |
|--------|-----------------------------|--------|-----------------------|
| POST   | /api/auth/register/         | Public | Create account        |
| POST   | /api/auth/login/            | Public | JWT login             |
| POST   | /api/auth/token/refresh/    | Public | Refresh access token  |
| GET    | /api/auth/profile/          | Auth   | Get own profile       |
| PATCH  | /api/auth/profile/          | Auth   | Update profile        |
| GET    | /api/auth/users/            | Admin  | List all users        |
| GET    | /api/auth/dashboard/        | Auth   | Dashboard stats       |
| POST   | /api/auth/fcm-token/        | Auth   | Update FCM token      |

### Modules
| Method | Endpoint                    | Access | Description           |
|--------|-----------------------------|--------|-----------------------|
| GET    | /api/modules/               | Auth   | List modules          |
| POST   | /api/modules/               | Admin  | Create module         |
| GET    | /api/modules/{id}/          | Auth   | Module detail         |
| PATCH  | /api/modules/{id}/          | Admin  | Update module         |
| DELETE | /api/modules/{id}/          | Admin  | Delete module         |
| POST   | /api/modules/{id}/view/     | Auth   | Mark viewed/completed |
| GET    | /api/modules/my-progress/   | Auth   | My completion status  |

### Drills
| Method | Endpoint                         | Access          | Description          |
|--------|----------------------------------|-----------------|----------------------|
| GET    | /api/drills/                     | Auth            | List drills          |
| POST   | /api/drills/                     | Admin/Teacher   | Create drill         |
| GET    | /api/drills/{id}/                | Auth            | Drill detail         |
| PATCH  | /api/drills/{id}/                | Admin/Teacher   | Update drill         |
| DELETE | /api/drills/{id}/                | Admin/Teacher   | Delete drill         |
| POST   | /api/drills/{id}/join/           | Auth            | Join drill           |
| POST   | /api/drills/{id}/complete/       | Auth            | Mark completed       |
| GET    | /api/drills/{id}/participants/   | Admin/Teacher   | List participants    |
| GET    | /api/drills/my/                  | Auth            | My participations    |

### Quizzes
| Method | Endpoint                          | Access | Description        |
|--------|-----------------------------------|--------|--------------------|
| GET    | /api/quizzes/                     | Auth   | List quizzes       |
| POST   | /api/quizzes/                     | Admin  | Create quiz        |
| GET    | /api/quizzes/{id}/                | Auth   | Quiz detail        |
| PATCH  | /api/quizzes/{id}/                | Admin  | Update quiz        |
| DELETE | /api/quizzes/{id}/                | Admin  | Delete quiz        |
| POST   | /api/quizzes/{id}/questions/      | Admin  | Add question       |
| POST   | /api/quizzes/{id}/submit/         | Auth   | Submit answers     |
| GET    | /api/quizzes/{id}/leaderboard/    | Auth   | Top scores         |
| GET    | /api/quizzes/my-scores/           | Auth   | My scores          |

### Notifications
| Method | Endpoint                         | Access | Description          |
|--------|----------------------------------|--------|----------------------|
| POST   | /api/notifications/              | Admin  | Create + broadcast   |
| GET    | /api/notifications/all/          | Admin  | All notifications    |
| GET    | /api/notifications/my/           | Auth   | My notifications     |
| POST   | /api/notifications/{id}/read/    | Auth   | Mark one read        |
| POST   | /api/notifications/read-all/     | Auth   | Mark all read        |

---

## ⚙️ Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- (Optional) PostgreSQL — SQLite used by default

---

### Backend

```bash
cd disaster-prep/backend

# 1. Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.example .env
# Edit .env as needed (SQLite used by default)

# 4. Run migrations
python manage.py migrate

# 5. Seed sample data
python manage.py seed_data

# 6. Start server
python manage.py runserver
```

API available at: http://localhost:8000

Django Admin: http://localhost:8000/admin  
Login: admin / admin123

---

### Frontend

```bash
cd disaster-prep/frontend

# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit REACT_APP_API_URL if backend is not on localhost:8000

# 3. Start dev server
npm start
```

App available at: http://localhost:3000

---

## 👥 Demo Accounts (after seed_data)

| Username  | Password    | Role    |
|-----------|-------------|---------|
| admin     | admin123    | Admin   |
| teacher1  | teacher123  | Teacher |
| student1  | student123  | Student |

---

## 🔑 Features by Role

| Feature                   | Student | Teacher | Admin |
|--------------------------|---------|---------|-------|
| View modules             | ✅      | ✅      | ✅    |
| Create/edit modules      | ❌      | ❌      | ✅    |
| View drills              | ✅      | ✅      | ✅    |
| Create/schedule drills   | ❌      | ✅      | ✅    |
| Join drills              | ✅      | ✅      | ✅    |
| View participants        | ❌      | ✅      | ✅    |
| Attempt quizzes          | ✅      | ✅      | ✅    |
| Create quizzes           | ❌      | ❌      | ✅    |
| Emergency guide          | ✅      | ✅      | ✅    |
| Send notifications       | ❌      | ❌      | ✅    |
| Admin panel              | ❌      | ❌      | ✅    |
| View all users           | ❌      | ❌      | ✅    |

---

## 🔌 Firebase Setup (for real push notifications)

1. Create project at https://console.firebase.google.com
2. Add Android/Web app, download `google-services.json`
3. Get Server Key from Project Settings → Cloud Messaging
4. Set `FIREBASE_SERVER_KEY=your-key` in backend `.env`
5. Replace mock `send_firebase_notification()` in `notifications/views.py` with real HTTP call
6. In frontend, integrate Firebase JS SDK and call `authAPI.updateFCMToken(token)` after user grants notification permission

---

## 🧰 Tech Stack

- **Backend**: Django 4.2, Django REST Framework, SimpleJWT, django-cors-headers
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **Frontend**: React 18, React Router 6, Axios, React Toastify
- **Auth**: JWT (access + refresh tokens, auto-refresh interceptor)
- **Push**: Firebase Cloud Messaging (mocked, ready to activate)
- **Offline**: Emergency Guide cached in localStorage
