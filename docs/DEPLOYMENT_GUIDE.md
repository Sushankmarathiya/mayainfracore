# Maya Infracore - Production Deployment Guide

This guide describes how to deploy the Maya Infracore backend API, frontend web client, MongoDB cluster, and WebSocket servers to production environments.

## Architecture Overview
- **Frontend**: Single Page Application built with React and Vite. Deployed on CDN / Static hosting (Vercel, Netlify, Cloudflare Pages, or AWS S3 + CloudFront).
- **Backend API**: Node.js / Express application with Socket.io WebSockets. Deployed on container platforms (AWS ECS, Render, Railway, DigitalOcean App Platform, or GCP Cloud Run).
- **Database**: MongoDB 6.0+ cluster with replica sets (MongoDB Atlas recommended).

---

## 1. Environment Configurations

### Backend Production `.env`
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/mayainfracore?retryWrites=true&w=majority
JWT_SECRET=super_strong_production_secret_key_minimum_64_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=https://mayainfracore.com
DEFAULT_ADMIN_EMAIL=admin@mayainfracore.com
DEFAULT_ADMIN_PASSWORD=ComplexSecureAdminPassword@2026
DEFAULT_ADMIN_PHONE=+919876500000
```

### Frontend Production `.env.production`
```env
VITE_API_URL=https://api.mayainfracore.com/api
VITE_SOCKET_URL=https://api.mayainfracore.com
```

---

## 2. Docker Containerization

### Backend `Dockerfile`
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
USER node
CMD ["node", "src/server.js"]
```

### Frontend `Dockerfile` (Multi-stage with Nginx)
```dockerfile
# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 3. Database Initialization & Seeding
In the production release pipeline, run database migrations and initial seed script once:
```bash
cd backend
npm run seed
```

---

## 4. Health Checks & Monitoring
- Health endpoint: `GET /api/health`
- WebSocket status check: Socket.io ping/pong interval is configured to 25s with 20s timeout.
- Process manager: Use PM2 in virtual machines:
  ```bash
  pm2 start src/server.js --name "mayainfracore-api" -i max
  ```

