# eLib - Digital Library Management System

A full-stack REST API for managing digital books with user authentication, file uploads, and CRUD operations. Built with Node.js, Express, TypeScript, MongoDB, and Cloudinary.

## 🚀 Features

- ✅ **User Authentication** - JWT-based registration and login
- ✅ **Book Management** - Complete CRUD operations for books
- ✅ **File Upload** - Cover images and PDF files via Cloudinary
- ✅ **Secure Access** - Protected routes with authentication middleware
- ✅ **TypeScript** - Full type safety throughout the application
- ✅ **MongoDB** - NoSQL database with Mongoose ODM
- ✅ **Cloud Storage** - Cloudinary integration for file management

## 📋 Table of Contents

- [Technologies Used](#technologies-used)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [Usage Examples](#usage-examples)
- [Contributing](#contributing)
- [License](#license)

## 🛠️ Technologies Used

- **Backend Framework:** Node.js, Express.js
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (JSON Web Tokens)
- **File Upload:** Multer
- **Cloud Storage:** Cloudinary
- **Password Hashing:** bcrypt
- **Validation:** express-validator
- **Error Handling:** http-errors

## 📦 Prerequisites

Before running this project, make sure you have:

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Cloudinary account
- npm or yarn package manager

## ⚙️ Installation

1. **Clone the repository**
```bash
git clone https://github.com/Shreeja5714/elib.git
cd elib
```

2. **Install dependencies**
```bash
npm install
```

3. **Create environment file**
```bash
cp .env.example .env
```

4. **Configure environment variables** (see below)

5. **Start MongoDB** (if running locally)
```bash
mongod
```

6. **Run the development server**
```bash
npm run dev
```

The server will start at `http://localhost:5513`

## 🔐 Environment Variables

Create a `.env` file in the root directory:
```env
# Server Configuration
PORT=5513
NODE_ENV=development

# Database
DATABASE_URL=mongodb://localhost:27017/elib

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Getting Cloudinary Credentials:
1. Sign up at [cloudinary.com](https://cloudinary.com/)
2. Go to Dashboard
3. Copy Cloud Name, API Key, and API Secret

## 📚 API Endpoints

### Authentication

#### Register User
```http
POST /api/users/register
Content-Type: application/json

{
  "name": "Shreeja Vyas",
  "email": "shreeja@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Shreeja Vyas",
    "email": "shreeja@example.com"
  }
}
```

#### Login User
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "shreeja@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Shreeja Vyas",
    "email": "shreeja@example.com"
  }
}
```

### Books (Protected Routes)

> **Note:** All book routes require authentication. Include the JWT token in the Authorization header:
> ```
> Authorization: Bearer <your_token_here>
> ```

#### Create Book
```http
POST /api/books
Authorization: Bearer <token>
Content-Type: multipart/form-data

Fields:
- title: "Book Title"
- genre: "Fiction"
- coverImage: <image file>
- file: <pdf file>
```

**Response:**
```json
{
  "message": "Book created successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "title": "Book Title",
    "coverImage": "https://res.cloudinary.com/...",
    "file": "https://res.cloudinary.com/..."
  }
}
```

#### Get All Books
```http
GET /api/books
```

**Response:**
```json
{
  "message": "Books retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Book Title",
      "genre": "Fiction",
      "author": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "John Doe"
      },
      "coverImage": "https://res.cloudinary.com/...",
      "file": "https://res.cloudinary.com/...",
      "createdAt": "2025-01-20T10:30:00.000Z",
      "updatedAt": "2025-01-20T10:30:00.000Z"
    }
  ]
}
```

#### Get Single Book
```http
GET /api/books/:bookId
```

**Response:**
```json
{
  "message": "Book retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Book Title",
    "genre": "Fiction",
    "author": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "coverImage": "https://res.cloudinary.com/...",
    "file": "https://res.cloudinary.com/...",
    "createdAt": "2025-01-20T10:30:00.000Z"
  }
}
```

#### Update Book
```http
PATCH /api/books/:bookId
Authorization: Bearer <token>
Content-Type: multipart/form-data

Fields (all optional):
- title: "Updated Title"
- genre: "Updated Genre"
- coverImage: <new image file>
- file: <new pdf file>
```

**Response:**
```json
{
  "message": "Book updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Updated Title",
    "genre": "Updated Genre",
    "coverImage": "https://res.cloudinary.com/...",
    "file": "https://res.cloudinary.com/..."
  }
}
```

#### Delete Book
```http
DELETE /api/books/:bookId
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Book deleted successfully"
}
```

## 📁 Project Structure
```
elib/
├── src/
│   ├── config/
│   │   ├── config.ts           # Environment configuration
│   │   ├── db.ts               # Database connection
│   │   └── cloudinary.ts       # Cloudinary setup
│   ├── middleware/
│   │   ├── authenticate.ts     # JWT authentication middleware
│   │   ├── multer.ts           # File upload configuration
│   │   └── globalErrorHandler.ts
│   ├── user/
│   │   ├── userModel.ts        # User schema
│   │   ├── userController.ts   # User controllers
│   │   └── userRouter.ts       # User routes
│   ├── book/
│   │   ├── bookModel.ts        # Book schema
│   │   ├── bookController.ts   # Book controllers (CRUD)
│   │   └── bookRouter.ts       # Book routes
│   ├── app.ts                  # Express app setup
│   └── server.ts               # Server entry point
├── public/
│   └── data/
│       └── uploads/            # Temporary file storage
├── .env                        # Environment variables
├── .env.example                # Environment template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 💡 Usage Examples

### Using cURL

**Register a user:**
```bash
curl -X POST http://localhost:5513/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Create a book:**
```bash
curl -X POST http://localhost:5513/api/books \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "title=My Book" \
  -F "genre=Fiction" \
  -F "coverImage=@/path/to/cover.jpg" \
  -F "file=@/path/to/book.pdf"
```

### Using Postman

1. **Register/Login** to get your JWT token
2. **Set Authorization** header: `Bearer <your_token>`
3. **For file uploads**, use `form-data` body type
4. **Add fields**: title, genre, coverImage (file), file (file)

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Protected routes
- ✅ User authorization checks
- ✅ Input validation
- ✅ Secure file handling
- ✅ Environment variable protection

## 🐛 Error Handling

The API uses standard HTTP status codes:

- `200` - Success
- `201` - Created
- `204` - Deleted
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

**Error Response Format:**
```json
{
  "message": "Error description",
  "errorStack": "Stack trace (in development only)"
}
```

## 🧪 Testing

### Manual Testing
Use Postman, Thunder Client, or cURL to test endpoints.

### Automated Testing (Future)
```bash
npm test
```

## 📝 Scripts
```bash
# Development
npm run dev          # Start development server with nodemon

# Production
npm run build        # Compile TypeScript to JavaScript
npm start            # Start production server

# Type checking
npm run type-check   # Check TypeScript types
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Use TypeScript
- Follow existing code patterns
- Add comments for complex logic
- Update README if needed


## 👤 Author

**Shreeja Vyas**
- GitHub: [@Shreeja5714](https://github.com/Shreeja5714)
- Email: shreeja228@gmail.com

## 🙏 Acknowledgments

- Express.js documentation
- MongoDB documentation
- Cloudinary API
- Coder's Gyan Youtube Video

Made with ❤️ by Shreeja Vyas
