.PHONY: up down build logs seed dev-frontend dev-backend

up:
	docker compose up --build -d

down:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f

dev-frontend:
	cd frontend && npm run dev

dev-backend:
	cd backend && uvicorn app.main:app --reload --port 8000

seed:
	cd backend && python -c "import asyncio; from app.seed import seed_database; asyncio.run(seed_database())"
