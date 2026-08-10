# Alumni Connect Platform

A full-stack web platform built with Node.js, Express, HTML, CSS, and JavaScript to facilitate networking and mentoring between alumni and students.

## Live Demo

[View Live Application](https://alumni-management-system-xd40.onrender.com)

## 🚀 Features

- **🔐 User Authentication** – JWT-based login & registration for alumni and students
- **📋 Alumni Directory** – Search, filter, and discover alumni by department, year, company, and skills
- **🤝 Connection Requests** – Send, accept, and manage professional connections
- **📰 Community Feed** – Post updates, like, and comment in a real-time social feed
- **👤 Profile Management** – Rich profiles with bio, skills, LinkedIn, GitHub, and mentoring availability
- **📱 Fully Responsive** – Mobile-first design that works on all screen sizes
- **🌙 Dark Mode UI** – Premium glassmorphism dark theme with smooth animations

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3 (Vanilla), JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Session | express-session |
| Storage | In-memory (no DB dependency for demo) |
| Icons | Feather Icons |
| Fonts | Google Fonts (Inter, Space Grotesk) |

## 📁 Project Structure

```
alumni-connect-platform/
├── server/
│   ├── index.js              # Express server entry point
│   ├── data/
│   │   └── db.js             # In-memory data store with seed data
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js           # Register / Login / Verify
│   │   ├── users.js          # User profile CRUD
│   │   ├── alumni.js         # Alumni directory & filters
│   │   ├── connections.js    # Networking / connections
│   │   └── posts.js          # Community feed posts
│   └── uploads/              # File upload directory
├── public/
│   ├── index.html            # Single-page app shell
│   ├── css/
│   │   └── style.css         # Complete stylesheet
│   └── js/
│       ├── api.js            # Centralised API client
│       ├── auth.js           # Authentication module
│       ├── directory.js      # Alumni directory module
│       ├── feed.js           # Community feed module
│       ├── connections.js    # Connections module
│       ├── profile.js        # User profile module
│       └── app.js            # App router & bootstrap
├── .env.example              # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## ⚡ Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- npm v9+

### 1. Clone the Repository

```bash
git clone https://github.com/naveen-kumar-sde/alumni-management-system.git
cd alumni-management-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and update values as needed (the defaults work fine for local development).

### 4. Start the Server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

### 5. Open in Browser

```
http://localhost:5000
```

## 🔑 Demo Accounts

Use these pre-seeded accounts to explore the platform:

| Name | Email | Password | Role |
|------|-------|----------|------|
| Naveen Kumar | naveen@example.com | password123 | Alumni (Google) |
| Priya Sharma | priya@example.com | password123 | Alumni (Microsoft) |
| Anjali Singh | anjali@example.com | password123 | Alumni (Infosys) |
| Karthik Rajan | karthik@example.com | password123 | Alumni (Amazon) |
| Meena Krishnan | meena@example.com | password123 | Student |

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/verify` | Verify JWT token |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get current user |
| PUT | `/api/users/me` | Update profile |
| GET | `/api/users/:id` | Get user by ID |

### Alumni
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/alumni` | List alumni (filterable) |
| GET | `/api/alumni/stats` | Platform statistics |
| GET | `/api/alumni/departments` | Available departments |
| GET | `/api/alumni/years` | Graduation years |

### Connections
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/connections/request` | Send connection request |
| PUT | `/api/connections/:id` | Accept / Reject request |
| GET | `/api/connections/me` | My connections |
| GET | `/api/connections/status/:userId` | Connection status |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts` | Get feed |
| POST | `/api/posts` | Create post |
| POST | `/api/posts/:id/like` | Like / Unlike post |
| POST | `/api/posts/:id/comment` | Add comment |
| DELETE | `/api/posts/:id` | Delete post |

## 🌐 Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Landing page with features and stats |
| Directory | `#directory` | Searchable alumni directory |
| Feed | `#feed` | Community posts and updates |
| Network | `#connections` | My connections & requests |
| Profile | `#profile` | My profile (authenticated) |

## 🎨 Design Highlights

- **Dark glassmorphism UI** with gradient accents
- **Animated hero** with floating orbs and grid overlay
- **Smooth page transitions** and micro-animations
- **Responsive grid layouts** that adapt to all screen sizes
- **Custom scrollbar** and selection styles
- **Toast notifications** for all user actions

## 🔒 Security

- Passwords hashed with bcryptjs (salt rounds: 10)
- JWT tokens with 7-day expiry
- Protected routes with authentication middleware
- CORS configured for frontend origin

## 📈 Future Enhancements

- [ ] MongoDB / PostgreSQL persistent database
- [ ] Real-time chat (Socket.io)
- [ ] Email notifications (Nodemailer)
- [ ] Job board / referrals section
- [ ] Event management for alumni meetups
- [ ] OAuth (Google / LinkedIn) login
- [ ] Alumni analytics dashboard

## 👤 Author

**Naveen Kumar**
- GitHub: [@naveen-kumar-sde](https://github.com/naveen-kumar-sde)..




---

*Built with ❤️ to bridge the gap between students and alumni.*
