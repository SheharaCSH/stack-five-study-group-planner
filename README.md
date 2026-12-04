# Stack Five – Study Group Planner (COMP229)

## Live Demo
https://stack-five-study-group-planner.onrender.com/

## Run the backend
1. Install Node.js and MongoDB (Compass shows it on localhost:27017)
2. `cd server`
3. Copy `.env.example` to a new file named `.env`
4. `npm install`
5. `npm run dev` → "MongoDB connected" and "Server on port 5000"

## Deploy frontend and backend together on Render
Create one **Web Service** from the repository and leave **Root Directory** blank.

- **Build Command:** `cd client && yarn install --production=false && yarn build`
- **Start Command:** `cd server && npm start`
- **Environment Variables:** set `MONGO_URI` to your MongoDB connection string and `JWT_SECRET` to a long, private random value. Render provides `PORT` automatically.

The server serves the built React app from `client/dist` and handles API requests under `/api`, so the frontend and backend use the same Render URL. In local development, Vite forwards `/api` requests to `http://localhost:5000`.

## API (base: http://localhost:5000/api)
- POST /auth/register, POST /auth/login, GET /auth/me (token)
- GET /groups, GET /groups/:id
- POST /groups, PUT /groups/:id, DELETE /groups/:id (Bearer token)

## Team tasks
| Role | Task | 
|---|---|
| Project Manager | Trello, External Design Document, slides, video, submission | 
| Front-End | Build the `client` (React + Vite): Register, Login, Group list, Create/Edit/Delete group. Call the API above, store the token, send `Authorization: Bearer <token>`. Commit to `client/` | 
| Back-End | Write `docs/api-endpoints.md`; then add join/leave group endpoints | 
| Database | Write `docs/database-schema.md` (User and StudyGroup fields); screenshot data in Compass | 
| Security/Tester | Write `docs/test-cases.md`; test all endpoints in Postman with screenshots | 

## Project Overview
Study Group Planner is a web application designed to help students organize and manage study groups for their courses. Users can register, log in, create study groups, view available groups, and manage the groups they own.

## Project Objectives
- Provide a centralized platform for managing study groups.
- Allow users to create, view, update, and delete study groups.
- Implement secure user authentication and authorization.
- Connect the application to MongoDB using Node.js and Express.
- Support teamwork through GitHub and Trello.

## Key Features
- User registration and login
- Study group creation and listing
- Editing and deleting study groups
- User profile page
- JWT-based authentication
- Authorization for group owners and administrators

## Project Management
The team uses Trello to organize the Product Backlog and track tasks through To Do, In Progress, and Done. GitHub is used for version control and collaboration.

## Project Team
- Chamudi Shehara Hennayaka (Back-End)
- Hwanhui Lee (Front-End)
- Jihyun Kim (Tester)
- Sunhum park (Project Manager)
- Robert Morada (Database)

Course: COMP229 - Web Application Development
Project: Stack Five - Study Group Planner

## Final Release Management

The Project Manager coordinates the final release of the Stack Five Study Group Planner and ensures that the application meets the COMP229 project requirements.

### Release Checklist

- [ ] Verify user registration and login.
- [ ] Verify user profile and account management.
- [ ] Verify study group CRUD operations.
- [ ] Verify frontend and backend integration.
- [ ] Review authentication and authorization.
- [ ] Review unit testing results.
- [ ] Review Cypress end-to-end testing results.
- [ ] Verify cloud deployment.
- [ ] Verify application performance.
- [ ] Verify CI/CD workflow.
- [ ] Update External Design Document (EDD v.3).
- [ ] Update Trello Product Backlog and Task Board.
- [ ] Review all team members' GitHub contributions.
- [ ] Prepare final submission files.

### Quality Assurance

Before the final submission, the team will review the application's functionality, usability, security, and deployment status.

Any identified issues will be documented and assigned to the appropriate team member for resolution.

### Team Collaboration

- GitHub: Source code management and version control.
- Trello: Task management and progress tracking.
- Pull Requests: Code review and team collaboration.
- Project Manager: Progress monitoring, documentation, release coordination, and final submission review.

### Definition of Done

A task is considered complete when:

- The implementation meets the project requirements.
- The functionality has been tested.
- Relevant documentation has been updated.
- Changes have been reviewed and merged.
- The corresponding Trello task has been updated.
