# AI STEM Bangla Simulator

A Django MVP that turns a Bangla STEM topic into an AI generated explanation, animated HTML Canvas simulation, Bangla narration, subtitles, fullscreen mode, and screenshot export.

## Features

* Bangla topic input
* AI generated title, explanation, and animation template
* Five Canvas templates: motion, flow, graph, particle, circuit
* Bangla voice narration using browser SpeechSynthesis
* Dark glass UI
* Mobile responsive layout
* Render deployment ready
* OpenAI key loaded from environment variable

## Project structure

```txt
stemai/
├── manage.py
├── requirements.txt
├── Procfile
├── build.sh
├── README.md
├── stemai/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── simulator/
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── urls.py
│   └── views.py
├── templates/
│   └── simulator/
│       └── index.html
└── static/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── app.js
    │   └── animations.js
    └── assets/
        └── .gitkeep
```

## Local setup

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Mac or Linux:

```bash
source venv/bin/activate
```

Install:

```bash
pip install -r requirements.txt
```

Set OpenAI key.

Windows PowerShell:

```bash
$env:OPENAI_API_KEY="your_api_key_here"
$env:DJANGO_SECRET_KEY="change-this-secret"
```

Mac or Linux:

```bash
export OPENAI_API_KEY="your_api_key_here"
export DJANGO_SECRET_KEY="change-this-secret"
```

Run:

```bash
python manage.py migrate
python manage.py runserver
```

Open:

```txt
http://127.0.0.1:8000/
```

## Render deployment

1. Push this folder to GitHub.
2. Go to Render and create a new Web Service.
3. Connect your GitHub repo.
4. Use these settings:

```txt
Build Command: ./build.sh
Start Command: gunicorn stemai.wsgi:application
```

5. Add environment variables:

```txt
OPENAI_API_KEY=your_api_key_here
DJANGO_SECRET_KEY=any_long_secret
DEBUG=False
ALLOWED_HOSTS=.onrender.com,your-custom-domain.com
```

6. Deploy.

## How AI output works

The backend asks OpenAI to return strict JSON:

```json
{
  "title": "বাংলা শিরোনাম",
  "template": "motion",
  "explanation": "ছোট বাংলা ব্যাখ্যা"
}
```

Allowed templates:

```txt
motion, flow, graph, particle, circuit
```

If the API key is missing or the API fails, the app returns a safe demo response so the frontend still works during presentation.

## Award demo tips

Use these topics:

```txt
নিউটনের দ্বিতীয় সূত্র
সালোকসংশ্লেষণ
বিদ্যুৎ প্রবাহ
ভগ্নাংশ
পরমাণুর গঠন
```

For voice, press **শুনুন** after the result appears. Browser voice support depends on installed system voices.
