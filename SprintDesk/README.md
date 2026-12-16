# SprintDesk

Role-based issue and progress tracker.

- backend/  Spring Boot 3.2 (Java 17) + MySQL + JWT
- frontend/ React 18 + Vite

## Run the backend
1. Start MySQL on localhost:3306 (or edit backend/src/main/resources/application.properties).
2. cd backend && mvn spring-boot:run   (API on http://localhost:8080)

## Run the frontend
1. cd frontend && npm install
2. npm run dev   (open http://localhost:5173)

## Workflow
1. Register as Team Lead and enter a team name.
2. Register an Employee account.
3. As the lead, add the employee by email, then assign tasks.
4. As the employee, update task status and progress.
