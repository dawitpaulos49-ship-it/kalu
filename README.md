# Bible Reading System

A comprehensive web-based Bible reading platform built with React.js, Node.js, and MySQL. This system helps users track their Bible reading progress, join groups, share prayer requests, and engage with a community of readers.

## Features

### Core Features
- **Annual Reading Plans** - Structured daily/weekly Bible reading schedules
- **Progress Tracking** - Automatic chapter completion tracking
- **Reminders & Notifications** - Email and push notification alerts
- **User Profiles** - Personal accounts with reading history
- **Offline Reading** - Download content and sync later (PWA)

### Community Features
- **Group Progress Tracking** - Monitor small groups/families
- **Notes & Highlights** - Personal annotations and bookmarks
- **Discussion Boards** - Community interaction and engagement
- **Prayer Requests** - Share and pray for others

### Gamification
- **Badges & Achievements** - Earn rewards for milestones
- **Streaks** - Track daily reading consistency
- **Leaderboards** - Friendly competition

### Leader Tools
- **Leader Dashboard** - Engagement analytics and insights
- **Analytics & Reporting** - Exportable reports
- **Customizable Plans** - Create chronological, topical, or seasonal plans
- **Church Integration** - Membership sync and event tie-ins

## Technology Stack

### Frontend
- React 18 with Vite
- React Router for navigation
- Zustand for state management
- Axios for API calls
- Lucide React for icons
- React Toastify for notifications
- Recharts for data visualization
- PWA support with Workbox

### Backend
- Node.js with Express
- MySQL database
- JWT authentication
- Bcrypt for password hashing
- Nodemailer for email notifications
- Web Push for browser notifications

## Project Structure

```
Almazcode/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── database/
│   │   └── schema.sql
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── plan.routes.js
│   │   ├── progress.routes.js
│   │   ├── group.routes.js
│   │   ├── note.routes.js
│   │   ├── badge.routes.js
│   │   ├── discussion.routes.js
│   │   ├── prayer.routes.js
│   │   ├── notification.routes.js
│   │   ├── analytics.routes.js
│   │   └── organization.routes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Navbar.css
    │   │   └── ProtectedRoute.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── ReadingPlans.jsx
    │   │   ├── TodayReading.jsx
    │   │   ├── Progress.jsx
    │   │   ├── Groups.jsx
    │   │   ├── GroupDetails.jsx
    │   │   ├── Notes.jsx
    │   │   ├── Community.jsx
    │   │   ├── PrayerRequests.jsx
    │   │   ├── Leaderboard.jsx
    │   │   ├── Profile.jsx
    │   │   ├── LeaderDashboard.jsx
    │   │   ├── Auth.css
    │   │   └── Dashboard.css
    │   ├── services/
    │   │   └── api.js
    │   ├── store/
    │   │   └── authStore.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Database Setup

1. **Create MySQL Database**
   ```bash
   mysql -u root -p
   ```

2. **Run the schema file**
   ```sql
   source backend/database/schema.sql
   ```

   Or manually execute the SQL file in MySQL Workbench or your preferred tool.

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   copy .env.example .env
   ```

4. **Edit `.env` file with your configuration**
   ```env
   PORT=5000
   NODE_ENV=development

   # Database
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=bible_reading_db
   DB_PORT=3306

   # JWT Secret (generate a random string)
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=7d

   # Email Configuration (optional for notifications)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password

   # Frontend URL
   FRONTEND_URL=http://localhost:5173
   ```

5. **Start the backend server**
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory (in a new terminal)**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file (optional)**
   ```bash
   echo VITE_API_URL=http://localhost:5000/api > .env
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`

## Usage

### First Time Setup

1. **Access the application**
   - Open your browser and go to `http://localhost:5173`

2. **Create an account**
   - Click "Sign up" and fill in your details
   - You'll be automatically logged in

3. **Enroll in a reading plan**
   - Navigate to "Plans" from the dashboard
   - Choose a reading plan and enroll
   - Select your start date

4. **Start reading**
   - Go to "Today's Reading" to see your daily assignment
   - Mark readings as complete to track progress

### User Roles

- **User**: Standard account with access to reading plans, notes, groups, and community features
- **Leader**: Can create groups, view analytics, and access leader dashboard
- **Admin**: Full system access including organization management

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify JWT token

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/history` - Get reading history

### Reading Plans
- `GET /api/plans` - Get all public plans
- `GET /api/plans/:id` - Get plan details
- `POST /api/plans/:id/enroll` - Enroll in plan
- `GET /api/plans/my/enrolled` - Get user's enrolled plans
- `POST /api/plans/custom` - Create custom plan

### Progress
- `GET /api/progress/today/:userPlanId` - Get today's reading
- `POST /api/progress/complete/:progressId` - Mark reading complete
- `GET /api/progress/plan/:userPlanId` - Get plan progress

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups/my` - Get user's groups
- `GET /api/groups/:id` - Get group details
- `POST /api/groups/:id/members` - Add member
- `GET /api/groups/:id/progress` - Get group progress

### Notes
- `POST /api/notes` - Create note
- `GET /api/notes` - Get user's notes
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Gamification
- `GET /api/badges` - Get all badges
- `GET /api/badges/my` - Get user's badges
- `GET /api/badges/leaderboard` - Get leaderboard
- `GET /api/badges/streak` - Get user's streak

### Discussions
- `GET /api/discussions` - Get topics
- `POST /api/discussions` - Create topic
- `GET /api/discussions/:id` - Get topic with comments
- `POST /api/discussions/:id/comments` - Add comment

### Prayer Requests
- `GET /api/prayers` - Get prayer requests
- `POST /api/prayers` - Create prayer request
- `POST /api/prayers/:id/pray` - Pray for request
- `PUT /api/prayers/:id/answered` - Mark as answered

## Development

### Building for Production

**Backend**
```bash
cd backend
npm start
```

**Frontend**
```bash
cd frontend
npm run build
```

The build files will be in `frontend/dist/`

### Database Migrations

To add new features or modify the database schema:
1. Update `backend/database/schema.sql`
2. Create migration SQL file with changes
3. Run migration against your database

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify MySQL is running
   - Check credentials in `.env` file
   - Ensure database exists

2. **Port Already in Use**
   - Change `PORT` in backend `.env` file
   - Update `VITE_API_URL` in frontend if backend port changes

3. **CORS Errors**
   - Verify `FRONTEND_URL` in backend `.env`
   - Check CORS configuration in `server.js`

4. **Authentication Issues**
   - Clear browser localStorage
   - Verify JWT_SECRET is set
   - Check token expiration settings

## Future Enhancements

- Mobile app (React Native)
- Audio Bible integration
- Advanced Bible search
- Study resources integration
- Multi-language support
- Social sharing features
- Advanced analytics dashboards
- Integration with church management systems

## Contributing

This is a foundational system that can be extended with additional features:
- Implement full page components
- Add more reading plan templates
- Create advanced analytics visualizations
- Enhance offline capabilities
- Add automated testing

## License

This project is provided as-is for educational and church use purposes.

## Support

For issues, questions, or contributions, please refer to the project documentation or contact your system administrator.

---

**Built with ❤️ for the Bible reading community**
