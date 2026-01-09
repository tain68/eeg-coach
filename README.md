# EEG Coach (Clean)

## Run (one-shot)
```bash
docker compose up --build
```

- Web (nginx): http://localhost:5174
- API docs: http://localhost:8000/docs

## Local frontend dev
```bash
cd frontend-web
cp .env.example .env
npm i
npm run dev
```

## Notes
- Frontend uses same-origin proxy in Docker:
  - calls `/api/...`
  - nginx proxies to `api:8000`
