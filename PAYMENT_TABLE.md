# Payment Database Table

## Payment Collection Schema

The `payments` collection stores all payment transaction information separately from bookings.

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | MongoDB document ID |
| `userId` | ObjectId | No | Reference to User (indexed) |
| `bookingId` | ObjectId | No | Reference to Booking (indexed) |
| `paymentIntentId` | String | Yes | Stripe payment intent ID (unique, indexed) |
| `stripeCustomerId` | String | No | Stripe customer ID |
| `amount` | Number | Yes | Amount in cents (smallest currency unit) |
| `currency` | String | Yes | Currency code (default: 'eur') |
| `status` | Enum | Yes | Payment status (indexed) |
| `paymentMethod` | Enum | Yes | Payment method |
| `customerEmail` | String | No | Customer email |
| `customerName` | String | No | Customer name |
| `customerPhone` | String | No | Customer phone |
| `metadata` | Object | No | Additional metadata |
| `failureReason` | String | No | Reason for payment failure |
| `paidAt` | Date | No | When payment was completed |
| `refundedAt` | Date | No | When payment was refunded |
| `refundId` | String | No | Stripe refund ID |
| `createdAt` | Date | Auto | Document creation timestamp |
| `updatedAt` | Date | Auto | Document update timestamp |

### Payment Status Enum
- `PENDING` - Payment initiated but not completed
- `PROCESSING` - Payment is being processed
- `SUCCEEDED` - Payment completed successfully
- `FAILED` - Payment failed
- `CANCELLED` - Payment was cancelled
- `REFUNDED` - Payment was refunded

### Payment Method Enum
- `CASH` - Cash on delivery
- `STRIPE` - Stripe payment
- `CARD` - Card payment (via Stripe)

## API Endpoints

### Create Payment Intent (saves payment record)
```
POST /payment/create-intent
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1499,
  "currency": "eur",
  "customerEmail": "customer@example.com",
  "customerName": "John Doe",
  "bookingId": "B001"
}
```

**Response:**
```json
{
  "clientSecret": "pi_xxx_secret_xxx",
  "paymentIntentId": "pi_xxx"
}
```

**Note:** This automatically creates a payment record in the database with status `PENDING`.

### Verify Payment (updates payment status)
```
POST /payment/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "paymentIntentId": "pi_xxx"
}
```

**Response:**
```json
{
  "status": "succeeded",
  "paymentIntentId": "pi_xxx",
  "amount": 1499,
  "currency": "eur",
  "paymentStatus": "SUCCEEDED"
}
```

**Note:** This automatically updates the payment record status in the database.

### Get My Payments
```
GET /payment/my-payments
Authorization: Bearer <token>
```

Returns all payments for the authenticated user.

### Get Payments by Booking
```
GET /payment/booking/:bookingId
Authorization: Bearer <token>
```

Returns all payments associated with a specific booking.

### Get All Payments (Admin Only)
```
GET /payment/all
Authorization: Bearer <token>
```

Returns all payments in the system (admin access only).

### Get Payment by Intent ID
```
GET /payment/:paymentIntentId
Authorization: Bearer <token>
```

Returns a specific payment by its payment intent ID.

## Payment Flow

1. **Create Payment Intent:**
   - User clicks "Pay with Card"
   - Frontend calls `POST /payment/create-intent`
   - Backend creates Stripe payment intent
   - **Payment record saved to database** with status `PENDING`

2. **Complete Payment:**
   - User completes payment in Stripe form
   - Frontend calls `POST /payment/verify`
   - Backend retrieves payment intent from Stripe
   - **Payment record updated** with status `SUCCEEDED` and `paidAt` timestamp

3. **Create Booking:**
   - After successful payment, booking is created
   - If `paymentIntentId` is provided in booking creation:
     - **Payment record is updated** with `bookingId` to link payment to booking

## Database Indexes

The payment collection has the following indexes for efficient queries:
- `userId` + `createdAt` (descending)
- `bookingId`
- `paymentIntentId` (unique)
- `status` + `createdAt` (descending)
- `paymentMethod`

## Example Payment Document

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "userId": "507f191e810c19729de860ea",
  "bookingId": "507f191e810c19729de860eb",
  "paymentIntentId": "pi_3ABC123xyz",
  "stripeCustomerId": "cus_ABC123",
  "amount": 149900,
  "currency": "eur",
  "status": "SUCCEEDED",
  "paymentMethod": "STRIPE",
  "customerEmail": "customer@example.com",
  "customerName": "John Doe",
  "customerPhone": "+1234567890",
  "metadata": {
    "bookingId": "B001",
    "userId": "507f191e810c19729de860ea"
  },
  "paidAt": "2025-12-16T10:30:00.000Z",
  "createdAt": "2025-12-16T10:25:00.000Z",
  "updatedAt": "2025-12-16T10:30:00.000Z"
}
```

