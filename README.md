# AI Kitchen Assistant

A full-stack AI-powered diet and nutrition management application that helps users track their daily food intake, analyze nutritional content, and maintain a healthy lifestyle using intelligent ingredient detection.

## 🎯 Project Overview

AI Kitchen Assistant is a comprehensive solution combining:
- **Image Recognition**: AI-powered ingredient detection from food photos using Google Gemini API
- **User Management**: Secure authentication and user profile management
- **Diet Tracking**: Daily log tracking for food intake and nutritional information
- **Analytics**: Visual insights into diet patterns and nutritional trends

## 🏗️ Architecture

### Project Structure

```
AI-KITCHEN/
├── diet-app-backend/           # Backend services
│   ├── node-main-service/      # Node.js/Express API server
│   └── python-ai-service/      # Python FastAPI AI service
└── diet-app-frontend/          # React frontend application
```

## 🚀 Technology Stack

### Frontend
- **Framework**: React 19 with Vite
- **Styling**: Tailwind CSS & PostCSS
- **State Management**: React Hooks
- **Routing**: React Router DOM
- **Visualization**: Recharts for charts and analytics
- **UI Components**: Lucide React icons
- **Animations**: Framer Motion
- **HTTP Client**: Axios

### Backend (Node.js)
- **Runtime**: Node.js with Express 5
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing
- **API Integration**: Google Generative AI
- **Dev Tools**: Nodemon for hot reload

### Backend (Python)
- **Framework**: FastAPI
- **AI Model**: Google Gemini 2.5 Flash
- **Image Processing**: Pillow (PIL)
- **CORS**: FastAPI CORS Middleware
- **Server**: Uvicorn

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **Python** (v3.8 or higher)
- **MongoDB** (local or cloud instance)
- **Google Gemini API Key** (for AI ingredient detection)
- **npm** or **yarn** (Node package manager)
- **pip** (Python package manager)

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd AI-KITCHEN
```

### 2. Backend Setup (Node.js Service)

```bash
cd diet-app-backend/node-main-service

# Install dependencies
npm install

# Create .env file with required variables
echo "MONGO_URI=your_mongodb_connection_string" > .env
echo "PORT=5000" >> .env
echo "JWT_SECRET=your_jwt_secret_key" >> .env

# Start the server
npm start
```

The Node server runs on `http://localhost:5000` by default.

### 3. AI Service Setup (Python)

```bash
cd diet-app-backend/python-ai-service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn pillow google-generativeai python-multipart

# Run the AI service
uvicorn main:app --host 0.0.0.0 --port 8080 --reload
```

The AI service runs on `http://localhost:8080` by default.

### 4. Frontend Setup (React)

```bash
cd diet-app-frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The frontend runs on `http://localhost:5173` by default (Vite dev server).

## 🔌 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /register` - Create new user account
- `POST /login` - User login and JWT token generation
- `PUT /profile` - Update user profile information

### Daily Logs Routes (`/api/logs`)
- `GET /` - Retrieve user's daily food logs
- `POST /` - Create new daily log entry
- `PUT /:id` - Update existing log entry
- `DELETE /:id` - Delete log entry

### AI Routes (`/api/ai`)
- `POST /detect-ingredients` - Analyze food image and detect ingredients

### Python AI Service (`/`)
- `POST /detect-ingredients` - Image upload endpoint for ingredient detection

## 📖 API Usage Examples

### Register User
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Detect Ingredients from Image
```bash
POST http://localhost:8080/detect-ingredients
Content-Type: multipart/form-data

file: <image_file>
```

Response:
```json
{
  "ingredients": ["Paneer", "Tomato", "Onion", "Ginger"]
}
```

## 🌍 Environment Variables

### Node.js Backend (.env)
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database
PORT=5000
JWT_SECRET=your_secret_key_here
```

### Python AI Service
Update the `genai.configure(api_key="YOUR_API_KEY")` in `main.py` with your Google Gemini API key.

## 🎨 Frontend Pages

- **Landing** - Welcome and introduction page
- **Login** - User authentication
- **Signup** - New user registration
- **Dashboard** - Main dashboard with daily logs overview
- **HistoryPage** - View historical diet logs and trends
- **Stats** - Nutritional statistics and analytics
- **EditProfile** - Update user profile information

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- CORS enabled for secure cross-origin requests
- Secure environment variable management

## 🚢 Running the Project

## Run All Services Separately

**Terminal 1 - Node.js Backend:**
```bash
cd diet-app-backend/node-main-service
npm start
```

**Terminal 2 - Python AI Service:**
```bash
cd diet-app-backend/python-ai-service
source venv/bin/activate  # or venv\Scripts\activate on Windows
uvicorn main:app --host 0.0.0.0 --port 8080 --reload
```

**Terminal 3 - React Frontend:**
```bash
cd diet-app-frontend
npm run dev
```

## 📊 Database Models

### User Model
- Email, password, name, profile information
- Authentication credentials and JWT tokens

### DailyLog Model
- User reference
- Food items and ingredients
- Timestamps
- Nutritional information

## 🎯 Features

✅ User registration and authentication
✅ Secure login with JWT tokens
✅ Real-time ingredient detection using AI
✅ Daily food intake logging
✅ Nutritional tracking and analytics
✅ User profile management
✅ Visual charts and statistics
✅ Responsive and modern UI
✅ Cross-platform support

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running and the connection string is correct
- Check firewall settings for port 27017

### Python Dependencies Issue
- Make sure virtual environment is activated
- Run `pip install -r requirements.txt` if `requirements.txt` exists
- For Google API issues, verify your Gemini API key

### CORS Errors
- Check that all services are running on allowed origins
- Verify CORS configuration in both backend and Python service

### Port Conflicts
- Change PORT in Node backend's `.env` file
- Change port in `uvicorn` command for Python service
- Vite will auto-assign port if 5173 is busy

## 📝 Development Notes

- Use `npm run lint` in frontend to check for code quality issues
- Keep environment variables secure and never commit `.env` files
- MongoDB connection should be configured via environment variables
- Always validate user input on backend before processing
- Test image upload functionality with various image formats

## 🤝 Contributing

1. Create a new branch for your feature
2. Commit changes with clear messages
3. Push to your branch
4. Create a pull request

## 📄 License

ISC

## 🎓 Project Status

This is a Final Year Project for AI-powered diet tracking and nutritional management.

---

**Last Updated**: July 2026

For issues or questions, please refer to the project documentation or create an issue in the repository.
