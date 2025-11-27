# Wallet Management System

A Node.js-based wallet management API that allows users to create accounts, fund wallets, transfer funds, and withdraw money.

## Features

- User account creation with faux token authentication
- Wallet funding
- Wallet withdrawals with balance validation
- Peer-to-peer fund transfers
- Transaction history tracking
- Comprehensive test coverage

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB (native driver)
- **Testing**: Jest + Supertest + MongoDB Memory Server

## Important Note: KnexJS Requirement

The assessment specified using KnexJS ORM with MongoDB. However, **KnexJS is a SQL query builder that only works with relational databases** (PostgreSQL, MySQL, SQLite, etc.) and **cannot be used with MongoDB**.

This implementation uses the **native MongoDB Node.js driver**, which is:

- The official and recommended approach for MongoDB
- Production-ready and fully supported
- Type-safe with TypeScript
- Feature-complete with aggregation, transactions, and indexing support

See [TECHNICAL_DESIGN.md](TECHNICAL_DESIGN.md) for detailed rationale.

## Prerequisites

- Node.js 18 or higher
- MongoDB 4.4 or higher
- npm or yarn

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd wallet-assessment

# Install dependencies
npm install
```

## Configuration

Create a `.env` file in the root directory:

```env
MONGO_URI=mongodb://localhost:27017/wallet-db
PORT=3000
```

## Running the Application

### Development Mode

```bash
npm run dev
```

The server will start at `http://localhost:4000` with hot-reloading enabled.

### Production Mode

```bash
# Build TypeScript
npm run build

# Start server
npm start
```

## Running Tests

```bash
npm test
```

Tests use MongoDB Memory Server for isolated, in-memory database testing.

## API Documentation

### Authentication

#### Register User

```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Response: 201 Created**

```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "John Doe",
  "email": "john@example.com",
  "walletBalance": 0,
  "fauxToken": "faux-token-507f1f77bcf86cd799439011"
}
```

### Wallet Operations

All wallet endpoints require authentication via Bearer token:

```
Authorization: Bearer {fauxToken}
```

#### Fund Wallet

```http
POST /wallet/fund
Authorization: Bearer {fauxToken}
Content-Type: application/json

{
  "amount": 1000
}
```

**Response: 200 OK**

```json
{
  "walletBalance": 1000
}
```

#### Withdraw from Wallet

```http
POST /wallet/withdraw
Authorization: Bearer {fauxToken}
Content-Type: application/json

{
  "amount": 500
}
```

**Response: 200 OK**

```json
{
  "walletBalance": 500
}
```

**Error Response: 400 Bad Request**

```json
{
  "message": "Insufficient balance"
}
```

#### Transfer Funds

```http
POST /wallet/transfer
Authorization: Bearer {fauxToken}
Content-Type: application/json

{
  "toUserId": "507f1f77bcf86cd799439012",
  "amount": 300
}
```

**Response: 200 OK**

```json
{
  "from": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "walletBalance": 200
  },
  "to": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Jane Smith",
    "walletBalance": 300
  }
}
```

#### Get Transaction History

```http
GET /wallet/transactions
Authorization: Bearer {fauxToken}
```

**Response: 200 OK**

```json
[
  {
    "_id": "507f1f77bcf86cd799439013",
    "type": "FUND",
    "amount": 1000,
    "fromUser": null,
    "toUser": "507f1f77bcf86cd799439011",
    "status": "SUCCESS",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

## Project Structure

```
wallet-assessment/
├── src/
│   ├── config/
│   │   └── db.ts              # Database connection
│   ├── controllers/
│   │   ├── auth.controller.ts # Authentication handlers
│   │   └── wallet.controller.ts # Wallet operation handlers
│   ├── middleware/
│   │   └── auth.middleware.ts # Token validation
│   ├── models/
│   │   ├── user.model.ts      # User data access
│   │   └── transaction.model.ts # Transaction logging
│   ├── routes/
│   │   ├── auth.routes.ts     # Auth endpoints
│   │   └── wallet.routes.ts   # Wallet endpoints
│   ├── services/
│   │   └── wallet.service.ts  # Business logic
│   ├── app.ts                 # Express app setup
│   └── server.ts              # Server entry point
├── tests/
│   ├── auth.test.ts           # Authentication tests
│   └── wallet.test.ts         # Wallet operation tests
├── jest.config.js             # Jest configuration
├── tsconfig.json              # TypeScript configuration
├── package.json
├── README.md
└── TECHNICAL_DESIGN.md        # Detailed technical documentation
```

## Example Usage

### 1. Register Two Users

```bash
# Register User A
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Iseoluwa","email":"iseoluwa@example.com"}'

# Save the fauxToken from response

# Register User B
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","email":"bob@example.com"}'
```

### 2. Fund Iseoluwa's Wallet

```bash
curl -X POST http://localhost:4000/wallet/fund \
  -H "Authorization: Bearer {iseoluwa-faux-token}" \
  -H "Content-Type: application/json" \
  -d '{"amount":1000}'
```

### 3. Transfer from Iseoluwa to Bob

```bash
curl -X POST http://localhost:4000/wallet/transfer \
  -H "Authorization: Bearer {iseoluwa-faux-token}" \
  -H "Content-Type: application/json" \
  -d '{"toUserId":"{bob-user-id}","amount":300}'
```

### 4. Check Transaction History

```bash
curl -X GET http://localhost:4000/wallet/transactions \
  -H "Authorization: Bearer {iseoluwa-faux-token}"
```

## Error Handling

The API returns appropriate HTTP status codes:

- `200 OK` - Successful operation
- `201 Created` - Resource created (user registration)
- `400 Bad Request` - Invalid input or business logic error
- `401 Unauthorized` - Missing or invalid authentication
- `500 Internal Server Error` - Unexpected server error

Error response format:

```json
{
  "message": "Human-readable error description"
}
```

## Development Notes

### MongoDB Transactions

The current implementation uses sequential operations suitable for development with standalone MongoDB.

For production deployment:

1. Set up MongoDB as a replica set (minimum 3 nodes)
2. Update [wallet.service.ts](src/services/wallet.service.ts) to use `session.withTransaction()`
3. This ensures ACID guarantees for financial operations

### Authentication

The faux token implementation is simplified for assessment purposes:

- Token format: `faux-token-{userId}`
- No expiration
- No refresh mechanism

Production systems should implement:

- JWT tokens with expiration
- Password hashing (bcrypt)
- Refresh token rotation
- Rate limiting

## Testing

The test suite includes:

**Authentication Tests**:

- User registration
- Input validation

**Wallet Operation Tests**:

- Funding wallet
- Withdrawing funds
- Insufficient balance handling
- Transferring between users
- Transaction history retrieval

All tests run with an in-memory MongoDB instance to ensure isolation.

## License

This project is for assessment purposes.

## Documentation

For detailed technical documentation, architecture decisions, and design rationale, see [TECHNICAL_DESIGN.md](TECHNICAL_DESIGN.md).
