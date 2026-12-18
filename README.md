# ExpenseWise – Personal Expense Tracker

ExpenseWise is a full-stack personal finance management application built using the MERN stack. It helps users track their income and expenses, monitor their financial balance, manage monthly budgets, and visualize their spending habits through interactive dashboards.

## Features

- **User Authentication:** Secure registration and login.
- **Dashboard:** View total income, expenses, current balance, and monthly savings.
- **Transaction Management:** Add, view, edit, and delete income and expense transactions.
- **Transaction Search and Filtering:** Find transactions using search and filtering options.
- **Budget Management:** Create and monitor monthly budgets.
- **Data Visualization:** Interactive charts for income, expenses, and spending categories.
- **Persistent Storage:** Store application data in MongoDB.
- **Responsive Interface:** Clean and user-friendly interface.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Charts | Recharts |
| API Communication | Axios |

## Project Structure

```text
ExpenseWise/
├── client/
│   ├── public/
│   └── src/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   └── validators/
├── scripts/
├── package.json
├── .gitignore
└── README.md
```

## Prerequisites

Make sure you have the following installed:

- Node.js and npm
- MongoDB Community Server
- MongoDB Compass (optional, for database management)
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ExpenseWise
```

### 2. Install dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 3. Configure environment variables

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
VITE_CURRENCY=INR
```

Create another `.env` file inside the `server` folder:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/expensewise
JWT_SECRET=your_secure_random_secret
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Replace the JWT secret with a secure random value.

### 4. Start MongoDB

Make sure your MongoDB server is running locally.

### 5. Run the application

From the root project directory, execute:

```bash
npm run dev
```

The application will be available at:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Application Screenshots

Add screenshots of your working application inside a `screenshots/` directory.

Example:

```markdown
![Dashboard](screenshots/dashboard.png)
![Transactions](screenshots/transactions.png)
![Budgets](screenshots/budgets.png)
```

## Testing

The application was manually tested for:

- User registration and login.
- Adding income and expense transactions.
- Editing and deleting transactions.
- Dashboard calculations and charts.
- Transaction search and filtering.
- Budget management.
- Data persistence after refreshing the application.

## AI-Assisted Development

AI development tools were used during the development process to assist with application structure, implementation, debugging, and code review.

The generated code and suggestions were reviewed and tested before being incorporated into the project.

## Code0 Usage

Code0 was used as an AI-assisted development tool during the development and review of ExpenseWise. It helped with understanding the project architecture, reviewing code, analyzing database models, and identifying potential improvements.

### Activities Performed

**1. Project Architecture Review**
- **Task:** Analyze the overall MERN application architecture.
- **How Code0 Helped:** Assisted in understanding the frontend, backend, API communication, and database organization.
- **Independent Verification:** Reviewed React components, Express routes, controllers, and MongoDB models.
- **Outcome:** Improved understanding of the application's architecture and component responsibilities.

**2. Backend API Review**
- **Task:** Review Express API routes and controller implementation.
- **How Code0 Helped:** Assisted in understanding how incoming requests are processed and responses are returned.
- **Independent Verification:** Checked route definitions, controller functions, and service methods.
- **Outcome:** Gained a clearer understanding of the backend request-response flow.

**3. Database Model Analysis**
- **Task:** Examine MongoDB schemas and their structure.
- **How Code0 Helped:** Assisted in understanding database models, their fields, and data organization.
- **Independent Verification:** Inspected Mongoose schema definitions and verified how application data is stored.
- **Outcome:** Improved understanding of database design and data management.

**4. Frontend and Backend Integration Review**
- **Task:** Analyze communication between the React frontend and Express backend.
- **How Code0 Helped:** Assisted in tracing API requests and understanding how frontend components use backend responses.
- **Independent Verification:** Reviewed Axios configurations, API service files, and corresponding backend endpoints.
- **Outcome:** Developed a better understanding of full-stack integration.

**5. Code Quality Review**
- **Task:** Review selected parts of the application for possible improvements.
- **How Code0 Helped:** Assisted in identifying potential code quality issues and suggesting improvements.
- **Independent Verification:** Examined the relevant source code and tested application functionality.
- **Outcome:** Improved understanding of code readability, maintainability, and debugging practices.

### Responsible Use of AI

Code0 was used as an assisting tool rather than a replacement for development and testing. Its suggestions were reviewed, and application functionality was independently verified before accepting changes.
## Future Improvements

- Export transactions to CSV or PDF.
- Advanced financial reports.
- Recurring transactions.
- Improved financial insights and analytics.

## Author

Developed as a full-stack MERN application project.
