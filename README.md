# Server Casino 🎰

A full-stack, production-quality casino and economy web application.

## 🚀 How to Run (Local Machine)

### The Easiest Way: Docker
1. **Install Docker**: Make sure you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
2. **Setup Environment**: Copy `.env.example` to `.env`.
3. **Run**: In the root directory, run:
   ```bash
   docker-compose up --build
   ```
4. **Access**:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

### Manual Setup (Without Docker)
If you don't want to use Docker, you need to have **PostgreSQL** and **Redis** running on your machine.

**1. Backend:**
```bash
cd backend
npm install
npm run dev
```

**2. Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 🧪 How to Test
We use **Jest** for backend testing.
```bash
cd backend
npm test
```

## 🔐 GOD-ADMIN Setup
The **very first account** you register via the website will automatically become the **GOD-ADMIN**. This account has absolute, irrevocable power over the entire system and can assign any permissions to other users.

## 🎲 Features
- **50+ Granular Permissions**: Controlled via a checkbox matrix in the Admin Panel.
- **25+ Casino & Skill Games**: All provably fair.
- **Real-time Notifications**: Instant balance updates and chat.
- **Manual Cashier System**: For Discord-based economy management.
- **Audit Logs**: Every administrative action is tracked.
