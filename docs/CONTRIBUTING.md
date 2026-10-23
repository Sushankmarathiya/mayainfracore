# Contributing to Maya Infracore Platform

Thank you for contributing to Maya Infracore! Please adhere to the following guidelines.

## Development Workflow
1. Fork the repository and create your feature branch:
   ```bash
   git checkout -b feature/luxury-virtual-tour
   ```
2. Ensure you have Node.js 18+ and MongoDB 6+ running locally.
3. Configure environment variables in `backend/.env` and `frontend/.env.local`.
4. Run automated test suites before committing:
   ```bash
   cd backend
   npm test
   ```
5. Follow code conventions:
   - Use meaningful commit messages (`feat: ...`, `fix: ...`, `docs: ...`).
   - Keep components modular and reusable.
   - Any modification to admin-facing mutation endpoints must log to `ActivityLog`.
6. Submit a Pull Request targeting `main`.

