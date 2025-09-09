# Booking API Specification

## Booking Collection Schema

The booking collection should have the following structure:

```json
{
  "id": "booking_id",
  "parent_id": "parent_user_id",
  "school_id": "school_id",
  "kid_name": "Emma Johnson",
  "kid_age": 4,
  "phone": "555-987-6543",
  "note": "Allergy information",
  "booking_date": "2024-01-15",
  "slot_start_time": "09:00",
  "slot_end_time": "17:00",
  "total_hours": 8.0,
  "total_amount": 124.00,
  "status": "pending", // "pending", "confirmed", "cancelled", "completed"
  "payment_status": "pending", // "pending", "paid", "failed", "refunded"
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

## Required API Endpoints

### 1. Create Booking
- **POST** `/api/v1/bookings`
- **Body**: 
```json
{
  "school_id": "school_id",
  "kid_name": "Emma Johnson",
  "kid_age": 4,
  "phone": "555-987-6543",
  "note": "Allergy information",
  "booking_date": "2024-01-15",
  "slot_start_time": "09:00",
  "slot_end_time": "17:00",
  "total_hours": 8.0,
  "total_amount": 124.00,
  "status": "pending",
  "payment_status": "pending"
}
```
- **Response**: Created booking object with all fields including generated ID and timestamps

### 2. Get User's Upcoming Bookings
- **GET** `/api/v1/bookings/upcoming`
- **Response**: Array of bookings with booking_date >= today, populated with school info

### 3. Get User's Booking History
- **GET** `/api/v1/bookings/history`
- **Response**: Array of past bookings with booking_date < today, populated with school info

### 4. Cancel Booking
- **PUT** `/api/v1/bookings/{booking_id}/cancel`
- **Response**: Updated booking object with status = "cancelled"

### 5. Update Payment Status
- **PUT** `/api/v1/bookings/{booking_id}/payment`
- **Body**: `{ "payment_status": "paid" }`
- **Response**: Updated booking object

## Population Requirements

When returning booking data, populate the `school` field with:
- `name`
- `address`
- `phone`
- `email`
- `hourly_rate`

## Authentication

All booking endpoints require authentication via Bearer token in the Authorization header.

## Validation Rules

1. `booking_date` must be today or future date
2. `start_time` and `end_time` must be valid time format (HH:MM)
3. `end_time` must be after `start_time`
4. `school_id` must exist and be valid
5. `hours` should match the difference between start_time and end_time
6. `total_charge` should be calculated as `hours * school.hourly_rate`
7. Only the booking owner (parent) can access/modify their bookings
