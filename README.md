# SportVerse Auction System - Full Stack Project

A comprehensive full-stack auction system for sports players with real-time live auctioning functionality similar to applications like RummyCircle. Built with Spring Boot backend and React frontend.

## 🚀 Features

### Real-time Live Auctioning
- ✅ **Real-time bid updates** - Bids appear instantly for all users
- ✅ **WebSocket communication** - No page refresh required
- ✅ **Live countdown timers** - Real-time auction timers
- ✅ **Instant notifications** - Real-time user feedback
- ✅ **Bid validation** - Minimum increments and timeout handling

### User Management
- **Admin Dashboard** - Manage players, teams, and auctions
- **Player Profiles** - Player registration and profile management
- **Team Profiles** - Team registration and management
- **Role-based Access Control** - Secure authentication and authorization

### Auction System
- **Live Bidding** - Real-time auction participation
- **Auction History** - Complete bidding history tracking
- **Price Management** - Dynamic pricing and bid increments
- **Status Tracking** - Real-time auction status updates

## 📁 Project Structure

```
SportVerse/
├── backend/                 # Spring Boot Java Backend
│   ├── src/main/java/
│   │   └── com/biddingapp/
│   │       ├── controllers/ # REST API Controllers
│   │       ├── models/      # JPA Entities
│   │       ├── services/    # Business Logic
│   │       ├── repositories/# Data Access Layer
│   │       ├── config/      # Security & WebSocket Config
│   │       ├── dto/         # Data Transfer Objects
│   │       ├── security/    # JWT Authentication
│   │       └── utils/       # Utility Classes
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── components/      # Reusable UI Components
│   │   ├── pages/          # Page Components
│   │   ├── context/        # React Context
│   │   ├── services/       # API & WebSocket Services
│   │   ├── styles/         # CSS & Styling
│   │   └── router/         # Routing Configuration
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🛠️ Prerequisites

- **Java 17** or higher
- **Node.js 16** or higher
- **MySQL 8.0** or higher
- **Maven** (for backend)

## 🗄️ Database Setup

1. **Install MySQL** and ensure it's running
2. **Create Database**:
   ```sql
   CREATE DATABASE SportVerse;
   ```
3. **Update Configuration** in `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

## ⚙️ Installation & Setup

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies and run**:
   ```bash
   # Using Maven wrapper
   ./mvnw spring-boot:run
   
   # Or using Maven directly
   mvn spring-boot:run
   ```

3. **Backend will start on**: `http://localhost:5204`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Frontend will start on**: `http://localhost:5173`

## 🔧 Configuration

### API Configuration
- **Frontend**: `http://localhost:5173`
- **Backend**: `http://localhost:5204`
- **API Proxy**: `/api` → `http://localhost:5204`
- **WebSocket**: `/ws` → `http://localhost:5204`

### CORS Configuration
Backend is configured to allow requests from:
- `http://localhost:5173`
- `http://localhost:5174`
- `http://localhost:5175`
- `http://127.0.0.1:5173`
- `http://127.0.0.1:5174`
- `http://127.0.0.1:5175`

## 🔐 Default Credentials

### Admin Access
- **Username**: `admin`
- **Password**: `admin123`

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/admin/login` | Admin login |
| `POST` | `/api/auth/login` | Player/Team login |
| `POST` | `/api/auth/register-player` | Player registration |
| `POST` | `/api/auth/register-team` | Team registration |

### Admin Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/dashboard` | Admin dashboard |
| `GET` | `/api/admin/all-players` | Get all players |
| `GET` | `/api/admin/accepted-players` | Get accepted players |
| `POST` | `/api/admin/update-player-status` | Update player status |
| `GET` | `/api/admin/all-teams` | Get all teams |
| `GET` | `/api/admin/auction-history` | Get auction history |

### Player Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/player/dashboard` | Player dashboard |
| `GET` | `/api/player/all-players` | Get all players |
| `GET` | `/api/player/all-teams` | Get all teams |

### Team Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/team/dashboard` | Team dashboard |
| `GET` | `/api/team/all-players` | Get all players |
| `GET` | `/api/team/all-teams` | Get all teams |

### Live Bidding (Real-time)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/live-bidding/start-auction/{playerId}` | Start auction |
| `POST` | `/api/live-bidding/place-bid` | Place bid |
| `GET` | `/api/live-bidding/active-auctions` | Get active auctions |
| `GET` | `/api/live-bidding/auction-status/{playerId}` | Get auction status |
| `POST` | `/api/live-bidding/stop-auction/{playerId}` | Stop auction |

### Auction Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auctions` | Create auction |
| `GET` | `/api/auctions` | Get all auctions |
| `GET` | `/api/auctions/{auctionId}` | Get auction by ID |
| `GET` | `/api/auctions/player/{playerId}` | Get auctions by player |
| `GET` | `/api/auctions/team/{teamId}` | Get auctions by team |
| `GET` | `/api/auctions/player/{playerId}/top-bid` | Get top bid for player |
| `GET` | `/api/auctions/price-range` | Get auctions by price range |
| `GET` | `/api/auctions/above-price` | Get auctions above price |
| `GET` | `/api/auctions/above-average` | Get auctions above average |
| `PUT` | `/api/auctions/{auctionId}/price` | Update auction price |
| `DELETE` | `/api/auctions/{auctionId}` | Delete auction |

## 🔌 WebSocket Endpoints

### Connection
- **WebSocket URL**: `ws://localhost:5204/ws`

### Topics
- `/topic/auction/{playerId}` - Auction-specific updates
- `/topic/auctions` - General auction updates

### Applications
- `/app/bid` - Send bid via WebSocket
- `/app/start` - Start auction via WebSocket

## 🚀 Quick Start

### Using Command Line
```bash
# Terminal 1 - Backend
cd backend
mvn spring-boot:run

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Using Batch File (Windows)
```cmd
# Start backend
start-backend.bat

# Start frontend
cd frontend
npm run dev
```

## 🧪 Testing

### Test WebSocket Connection
```javascript
// In browser console
const socket = new SockJS('http://localhost:5204/ws')
const stompClient = Stomp.over(socket)

stompClient.connect({}, (frame) => {
  console.log('Connected to WebSocket:', frame)
  
  // Subscribe to auction updates
  stompClient.subscribe('/topic/auction/1', (message) => {
    console.log('Auction update:', JSON.parse(message.body))
  })
})
```

## 🔧 Troubleshooting

### Common Issues

#### 1. Database Connection Error
**Symptoms**: Backend fails to start with database connection errors
**Solutions**:
- Ensure MySQL is running
- Check database credentials in `application.properties`
- Verify database `SportVerse` exists
- Test connection: `mysql -u username -p SportVerse`

#### 2. CORS Errors
**Symptoms**: Frontend can't connect to backend API
**Solutions**:
- Backend CORS is configured for development ports
- Frontend proxy is configured in `vite.config.js`
- Check browser console for CORS errors
- Verify backend is running on port 5204

#### 3. Port Conflicts
**Symptoms**: Application fails to start
**Solutions**:
- Backend: 5204
- Frontend: 5173
- Ensure ports are available
- Check for other applications using these ports

#### 4. JWT Token Issues
**Symptoms**: Authentication fails or tokens expire quickly
**Solutions**:
- Check JWT secret in `application.properties`
- Verify token expiration settings
- Clear browser localStorage if needed
- Check JWT configuration in `JwtGenerator.java`

#### 5. WebSocket Connection Issues
**Symptoms**: Real-time features not working
**Solutions**:
- Check if backend is running on port 5204
- Verify WebSocket endpoint `/ws` is accessible
- Check browser console for WebSocket errors
- Ensure WebSocket configuration in `WebSocketConfig.java`

### Development Tips

1. **Backend Logs**: Check console output for Spring Boot logs
2. **Frontend Logs**: Check browser console for React errors
3. **Network Tab**: Use browser dev tools to monitor API calls
4. **WebSocket Tab**: Monitor WebSocket connections in browser dev tools
5. **Database**: Use MySQL client to verify data

### Debugging Steps

1. **Check Application Status**:
   ```bash
   # Backend health check
   curl http://localhost:5204/api/health
   
   # Frontend status
   curl http://localhost:5173
   ```

2. **Verify Database**:
   ```sql
   USE SportVerse;
   SHOW TABLES;
   SELECT * FROM account;
   ```

3. **Check Logs**:
   - Backend: Console output during startup
   - Frontend: Browser console (F12)

4. **Test API Endpoints**:
   ```bash
   # Test admin login
   curl -X POST http://localhost:5204/api/auth/admin/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}'
   ```

## 📚 Dependencies

### Backend (Java/Spring Boot)
- **Spring Boot 3.5.4**
- **Spring Security** - Authentication & Authorization
- **Spring Data JPA** - Database operations
- **Spring WebSocket** - Real-time communication
- **MySQL Connector** - Database driver
- **JWT** - Token-based authentication
- **Lombok** - Code generation

### Frontend (React)
- **React 19.1.0** - UI framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client
- **StompJS** - WebSocket client
- **SockJS** - WebSocket fallback
- **Formik & Yup** - Form handling & validation
- **Framer Motion** - Animations
- **React Icons** - Icon library
- **Tailwind CSS** - Styling framework
- **Vite** - Build tool

## 🤝 Support

If you encounter issues:

1. **Check Logs**: Both backend and frontend consoles
2. **Verify Prerequisites**: Ensure all required software is installed
3. **Database Configuration**: Verify MySQL setup and credentials
4. **Network Connectivity**: Check frontend-backend communication
5. **Browser Console**: Check for JavaScript errors

### Getting Help

1. **Check this README** for common solutions
2. **Review the logs** in both applications
3. **Test individual components** (database, backend, frontend)
4. **Verify configuration** in `application.properties`
5. **Check browser network tab** for failed requests

## 📄 License

This project is for educational purposes. Feel free to use and modify as needed.

---

**SportVerse Auction System** - A real-time sports player auction platform with live bidding functionality. "# Sportverse" 
