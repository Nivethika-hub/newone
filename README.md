
  # EcoFinds 🌿

EcoFinds is a modern, sustainable second-hand marketplace application. It aims to promote a circular economy by allowing users to buy and sell pre-loved, eco-friendly items ranging from electronics and furniture to fashion and books. The platform provides a seamless e-commerce experience with user authentication, product listings, a wishlist, shopping cart, and mock checkout functionality.

---

## 🚀 Features

- **User Authentication:** Secure signup and login using JSON Web Tokens (JWT).
- **Marketplace Feed:** Browse all available second-hand products with dynamic search, category filtering, and price sorting.
- **Sell Your Items:** Users can create their own product listings to sell on the platform.
- **Shopping Cart & Checkout:** Add items to your cart and simulate a checkout process that creates a permanent purchase history.
- **Wishlist:** Save your favorite items to your personal wishlist for later.
- **Profile Dashboard:** View account details and a history of all previous purchases.

---

## 💻 Tech Stack

### Frontend
- **React 18** - UI Library
- **Vite** - Lightning-fast frontend build tool
- **TypeScript** - Strongly typed programming language
- **Tailwind CSS** - Utility-first CSS framework for rapid styling
- **shadcn/ui** - Reusable UI components
- **Lucide React** - Beautiful, consistent iconography
- **React Router** - (Custom simulated navigation)
- **Axios** - Promise-based HTTP client for the browser

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Fast, unopinionated web framework for Node.js
- **MongoDB** - NoSQL document database for scalable storage
- **Mongoose** - Elegant MongoDB object modeling for Node.js
- **TypeScript** - Strict typing for backend logic
- **JWT (jsonwebtoken)** - Secure authentication and session management
- **Bcrypt** - Password-hashing function
- **Cors & Dotenv** - Middleware for cross-origin requests and environment variables

---

## 🛠️ Installation & Setup

You will need two separate terminal windows to run both the frontend and backend servers. Ensure you have **Node.js** and **MongoDB** installed on your machine.

### 1. Backend Setup
1. Open a terminal and navigate to the server directory:
   ```bash
   cd server
nstall dependencies:
bash
npm install
Ensure you have a .env file in the server directory with your MongoDB connection string and JWT secret.
Start the backend development server:
bash
npm run dev
The backend will run on http://localhost:5000.




2. Frontend Setup
Open a new terminal and navigate to the main project directory:
bash
cd Eco_finds_SecondHand_Market_Place
Install dependencies:
bash
npm install
Start the Vite development server:
bash
npm run dev
The frontend will run on http://localhost:3000. It will automatically proxy API requests to the backend.
