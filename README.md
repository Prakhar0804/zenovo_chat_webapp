# 💬 Zenovo Chat Application

A modern, real-time chat application built with React TypeScript and Node.js, featuring beautiful animations, emoji support, and a sleek dark theme.

## ✨ Features

- **Real-time Messaging** - Instant communication with Socket.io
- **User Authentication** - Secure JWT-based auth system
- **Beautiful UI** - Modern Material-UI design with dark theme
- **Smooth Animations** - Framer Motion powered transitions
- **Message Reactions** - Express yourself with emoji reactions
- **Typing Indicators** - See when others are typing
- **Multiple Rooms** - Organize conversations by channels
- **File Sharing** - Share images and files (coming soon)
- **Responsive Design** - Works perfectly on all devices

## 🚀 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Material-UI (MUI)** for components
- **Framer Motion** for animations
- **Socket.io Client** for real-time communication
- **Axios** for HTTP requests
- **React Router** for navigation

### Backend
- **Node.js** with TypeScript
- **Express.js** web framework
- **Socket.io** for real-time communication
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing

## 📁 Project Structure

```
zenovo-chat-app/
├── frontend/                 # React TypeScript frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── Auth/        # Authentication components
│   │   │   └── Chat/        # Chat-related components
│   │   ├── contexts/        # React contexts
│   │   └── ...
│   ├── package.json
│   └── vite.config.ts
├── backend/                  # Node.js TypeScript backend
│   ├── src/
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # Express routes
│   │   ├── sockets/         # Socket.io handlers
│   │   ├── middleware/      # Custom middleware
│   │   └── index.ts         # Server entry point
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v20 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the repository
```bash
git clone <repository-url>
cd zenovo-chat-app
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```env
PORT=3001
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
MONGODB_URI=mongodb://localhost:27017/zenovo-chat
```

Build and start the backend:
```bash
npm run build
npm start
```

For development with auto-reload:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory:
```env
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3001
```

Start the frontend development server:
```bash
npm run dev
```

### 4. MongoDB Setup
Make sure MongoDB is running locally, or update the `MONGODB_URI` in your backend `.env` file to point to your MongoDB Atlas cluster.

## 🎯 Usage

1. **Register/Login** - Create an account or login with existing credentials
2. **Join Channels** - Click on different channels in the sidebar
3. **Send Messages** - Type your message and press Enter
4. **Add Reactions** - Hover over messages to see reaction options
5. **Reply to Messages** - Use the reply button to respond to specific messages

## 🎨 Key Features Showcase

### Real-time Communication
- Instant message delivery
- Typing indicators
- Online user status

### Modern UI/UX
- Smooth animations and transitions
- Beautiful gradient themes
- Responsive design
- Emoji picker integration

### User Experience
- Message reactions
- Reply functionality
- Message editing and deletion
- Multiple chat rooms

## 🔧 Development

### Available Scripts

#### Backend
- `npm run dev` - Start development server with nodemon
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server

#### Frontend
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Messages
- `GET /api/messages/:room` - Get messages for a room
- `POST /api/messages/:messageId/react` - Add/remove reaction

### Socket Events
- `sendMessage` - Send a new message
- `typing` - Send typing indicator
- `addReaction` - Add message reaction
- `joinRoom` - Join a chat room
- `leaveRoom` - Leave a chat room

## 🚀 Deployment

### Backend Deployment
1. Build the application: `npm run build`
2. Set environment variables on your hosting platform
3. Start the server: `npm start`

### Frontend Deployment
1. Update API URLs in `.env` for production
2. Build the application: `npm run build`
3. Deploy the `dist` folder to your hosting platform

## 🔮 Future Enhancements

- [ ] File and image sharing
- [ ] Voice messages
- [ ] Video calling
- [ ] Message search
- [ ] User profiles and avatars
- [ ] Private messaging
- [ ] Message encryption
- [ ] Push notifications
- [ ] Mobile app with React Native

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Support

If you have any questions or need help, please open an issue or contact the development team.

---

Built with ❤️ using React, Node.js, and modern web technologies.
