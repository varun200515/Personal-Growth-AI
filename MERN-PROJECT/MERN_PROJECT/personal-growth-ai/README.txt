personal-growth-ai(frontend)/
│
├── public/
│
├── src/
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── ChatBox.jsx
│   │   ├── ExpenseTracker.jsx
│   │   └── FoodTracker.jsx
│   │
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Home.jsx
│   │   ├── Chat.jsx
│   │   ├── Expenses.jsx
│   │   └── Food.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── package.json
└── vite.config.js
commands:
npm create vite@latest ----->give the project name as personal-growth-ai and select typescript then create app
npm install axios react-router-dom
npm install -D tsx
npm install tailwindcss @tailwindcss/vite
npm install
netstat -ano | findstr :3000
after running the above command it will show output as below:
TCP    0.0.0.0:3306           0.0.0.0:0              LISTENING       5500
the number beside listening is the PID
if netstat -ano | findstr :3000 is not working then use the below command:
netstat -aon | findstr LISTENING  
after giving the above command it will shows some outputswith different port numbers
so check for port no 3000 and identify the PID number beside listening and then use the below command
taskkill /PID YourPidNumber /F
npm run dev
backend/
│
├── server.js
├── .env
├── package.json
│
├── config/
│   └── db.js
│
├── models/
│   ├── User.js
│   ├── Expense.js
│   ├── FoodLog.js
│   └── Chat.js
│
├── routes/
│   ├── authRoutes.js
│   ├── expenseRoutes.js
│   ├── foodRoutes.js
│   └── chatRoutes.js
│
├── controllers/
│   ├── authController.js
│   ├── expenseController.js
│   ├── foodController.js
│   └── chatController.js
│
└── middleware/
    └── errorHandler.js
    commands for backend
cd backend
npm init -y
npm install express mongoose dotenv cors
npm install nodemon --save-dev
node server.js




