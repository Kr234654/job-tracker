# Job Tracker API
Django REST Framework API: register, token login, aur apni job applications ka CRUD.

## Run (Windows)
    python -m venv venv
    venv\Scripts\python -m pip install -r requirements.txt
    venv\Scripts\python manage.py migrate
    venv\Scripts\python manage.py test
    venv\Scripts\python manage.py runserver

## Routes
| Method | Route |
|---|---|
| POST | /api/register/, /api/login/ |
| GET, POST | /api/jobs/ |
| GET, PUT, PATCH, DELETE | /api/jobs/{id}/ |

Jobs routes ke liye header: `Authorization: Token <token>`
