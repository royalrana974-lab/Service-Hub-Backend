# Stripe Payment Integration Setup

## Environment Variables

Add the following environment variables to your `.env` file in the backend directory:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_... # Replace with your Stripe secret key from Stripe Dashboard
STRIPE_WEBHOOK_SECRET=whsec_... # Optional: For webhook verification in production
```

## Frontend Configuration

The Stripe publishable key is already configured in `frontend/src/config.ts`. If you need to change it, update:

```typescript
export const STRIPE_PUBLISHABLE_KEY = 'pk_test_...'; // Replace with your Stripe publishable key
```

Or set it as an environment variable:
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_... # Replace with your Stripe publishable key
```

## API Endpoints

### Create Payment Intent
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

Response:
```json
{
  "clientSecret": "pi_xxx_secret_xxx",
  "paymentIntentId": "pi_xxx"
}
```

### Verify Payment
```
POST /payment/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "paymentIntentId": "pi_xxx"
}
```

## Booking Flow

1. User selects provider and fills booking details
2. On "Confirm Booking" step, user chooses payment method:
   - **Cash on Delivery**: Booking created immediately with `paymentStatus: PENDING`
   - **Pay with Card**: Creates Stripe payment intent and shows payment form
3. After successful payment, booking is created with `paymentStatus: PAID` and `paymentMethod: STRIPE`

## Payment Status

Bookings now include:
- `paymentStatus`: `PENDING`, `PAID`, `FAILED`, `REFUNDED`
- `paymentMethod`: `CASH`, `STRIPE`
- `paymentIntentId`: Stripe payment intent ID (for Stripe payments)

