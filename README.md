# SwiftParcel – Parcel Management System

A full-stack parcel booking and management application built using React, Node.js, Express.js and MongoDB.

## 1. Technologies Used

**Frontend**
- React.js
- Vite
- React Router
- Context API
- Axios

**Backend**
- Node.js
- Express.js
- JWT Authentication
- bcryptjs
- Mongoose
- NodeCache
- EventEmitter

**Database**
- MongoDB
- MongoDB Compass

## 2. Main Features

- Customer registration and login.
- JWT-based authentication and role-based authorization.
- Parcel booking with origin hub and destination details.
- Automatic parcel charge calculation.
- View and cancel customer-owned parcels.
- Agent panel for managing parcel status.
- Hub management restricted to agents.
- Request logging and centralized error handling.
- Input validation and database schema validation.
- Hub caching with a 60-second TTL.
- Asynchronous parcel notification events.

## 3. Project Structure

```text
SwiftParcel/
├── backend/
│   ├── cache/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── listeners/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## 4. Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB running locally
- Git

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_long_random_secret
```

Seed the initial hub records:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` and configure the backend API URL.

Start the frontend:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

## 5. REST API Documentation

Base URL:

`http://localhost:5000/api/v1`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a customer | Public |
| POST | `/auth/login` | Login and receive JWT | Public |
| GET | `/hubs` | Retrieve available hubs | Public |
| PATCH | `/hubs/:id` | Update hub operational status | Agent |
| POST | `/parcels` | Book a new parcel | Customer |
| GET | `/parcels/my` | Retrieve logged-in customer's parcels | Customer |
| PATCH | `/parcels/:id/cancel` | Cancel an eligible parcel | Authenticated owner |
| PATCH | `/parcels/:id/status` | Update parcel delivery status | Agent |

### Authentication

Protected endpoints use JWT authentication.

Include the token in the request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

The backend verifies the token and checks the user's role before allowing access to restricted operations.

### Parcel Booking Example

```json
{
  "originHubId": "YOUR_HUB_ID",
  "destinationCity": "Ahmedabad",
  "weightKg": 2,
  "serviceType": "express"
}
```

## 6. Middleware Implementation

The backend uses the following custom middleware:

- **requestLogger:** Logs incoming HTTP requests and response information.
- **authGuard:** Verifies JWT tokens and authenticates users.
- **authorize:** Checks user roles before allowing restricted operations.
- **validateParcel:** Validates parcel booking input.
- **errors:** Handles application errors centrally and returns appropriate HTTP status codes.

The application also includes a 404 handler for undefined API routes.

## 7. MongoDB and Business Rules

The application uses three main Mongoose models:

- **Customer:** Stores customer and agent account information.
- **Hub:** Stores hub name, city, pincode and operational status.
- **Parcel:** Stores tracking information, customer reference, origin hub, destination, weight, service type, charge and delivery status.

### Parcel Pricing

The parcel charge is calculated using:

`round((50 + 20 × weightKg) × serviceMultiplier)`

Where:

- Standard service multiplier = 1
- Express service multiplier = 1.5

The application validates parcel weight between 0.1 kg and 30 kg.

### Parcel Status Flow

```text
Booked
  ↓
In Transit
  ↓
Out for Delivery
  ↓
Delivered
```

Parcel status updates must follow the defined forward sequence.

Customers can cancel only their own parcels while the parcel is still in the booked state.

## 8. Caching and Event-Driven Processing

The hub listing endpoint uses NodeCache with a 60-second TTL.

The API returns an `X-Cache` response header:

- `MISS`: Data was fetched without a valid cached entry.
- `HIT`: Data was served from the cache.

When an agent updates a hub, the hub cache is invalidated so that subsequent requests retrieve updated information.

The application also uses a custom EventEmitter for parcel notifications. Notification processing is asynchronous and does not make the parcel booking HTTP response wait for the notification delay.

## 9. Testing Performed

The following functionality has been tested during development:

- Customer registration and login.
- JWT authentication.
- Role-based access control.
- Hub retrieval and hub updates.
- Cache HIT and MISS responses.
- Cache invalidation after hub updates.
- Parcel booking and automatic price calculation.
- Customer-specific parcel retrieval.
- Parcel cancellation and ownership checks.
- Sequential parcel status updates.
- Invalid parcel weight validation.
- Asynchronous notification event execution.

## 10. Security Considerations

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Role-based authorization protects restricted endpoints.
- Parcel ownership is checked before cancellation.
- Input validation is performed before database operations.
- Environment variables are used for sensitive configuration.
- `.env` files and `node_modules` are excluded from Git.

## 11. Future Improvements

- Integration with an actual email or SMS notification service.
- Deployment to a cloud hosting platform.
- Real-time parcel tracking.
- More detailed analytics for agents.
- Automated backend and frontend test suites.

---

**Project:** SwiftParcel  
**Type:** Full-Stack Parcel Management System  
**Frontend:** React.js  
**Backend:** Node.js and Express.js  
**Database:** MongoDB

## 12. Performance Optimization and Event-Driven Processing (Task 4)

### A. Hub Data Caching

SwiftParcel uses NodeCache to improve the performance of frequently requested hub data.

Configuration:
- Standard TTL: 60 seconds
- Cache cleanup check interval: 15 seconds
- Cache key: `hubs:all`

**Working:**

1. When the client requests the hub list, the backend checks the cache.
2. If cached data exists, it returns the data with `X-Cache: HIT`.
3. If the cache is empty or expired, MongoDB is queried and the result is stored in the cache with `X-Cache: MISS`.
4. When an agent updates a hub's operational status, the existing hub cache is invalidated.
5. The next hub request fetches fresh data from MongoDB.

**Performance Evidence:**

| Request | Expected Header | Explanation |
|---|---|---|
| First hub request | `X-Cache: MISS` | Data fetched from MongoDB |
| Second hub request | `X-Cache: HIT` | Data served from cache |
| Request after hub update | `X-Cache: MISS` | Cache invalidated and refreshed |

### B. Asynchronous Event-Driven Notifications

SwiftParcel implements a custom Node.js EventEmitter to process parcel booking notifications asynchronously.

**Implementation:**

- A custom event named `parcel-booked` is created.
- The event is emitted after a parcel is successfully saved.
- `setImmediate()` schedules the event emission without making the HTTP handler wait for notification processing.
- The notification listener processes the event asynchronously.
- A simulated two-second delay demonstrates that notification processing does not block the parcel booking response.

**Notification Flow:**

```text
Customer books parcel
        |
        v
Parcel saved in MongoDB
        |
        v
HTTP response sent
        |
        v
parcel-booked event emitted
        |
        v
Notification listener receives event
        |
        v
Simulated notification processing
        |
        v
Notification completed
```

The current implementation demonstrates asynchronous notification processing through server logs. It can later be extended to integrate real email or SMS services.

### C. Benefits

1. Reduces repeated database queries for frequently accessed hub information.
2. Improves response efficiency when cached data is available.
3. Prevents outdated hub information from remaining in the cache after updates.
4. Separates notification processing from the main parcel booking workflow.
5. Makes the application easier to extend with additional event-driven services.


## Task 5(b): Response-Time Evidence

The GET /api/v1/hubs endpoint was tested using Postman.
Three MISS and three HIT response times were recorded.

| Round | Cache Status | Response Time |
|---|---|---:|
| 1 | MISS | 52 ms |
| 1 | HIT | 16 ms |
| 2 | MISS | 54 ms |
| 2 | HIT | 6 ms |
| 3 | MISS | 398 ms |
| 3 | HIT | 6 ms |
| **Average** | **MISS** | **168 ms** |
| **Average** | **HIT** | **9.33 ms** |

**Observation:** Cached requests were significantly faster, averaging 9.33 ms compared with 168 ms for database-backed requests. The third MISS measurement was unusually high and increased the MISS average.


### 5(d) Scaling Analysis

When SwiftParcel runs three backend instances, each instance has its own node-cache, which can cause inconsistent cached data. Redis should replace node-cache to provide a shared cache across all instances. The in-process EventEmitter cannot communicate between different instances, so a message broker such as RabbitMQ should be used for shared event processing. This supports stateless backend instances because shared data and background jobs are handled by external services.

