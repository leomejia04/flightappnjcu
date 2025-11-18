

-- Clean up legacy tables from the previous schema (safe if they do not exist)
DROP TABLE IF EXISTS "Reviews" CASCADE;
DROP TABLE IF EXISTS "Cancellation" CASCADE;
DROP TABLE IF EXISTS "Payment" CASCADE;
DROP TABLE IF EXISTS "Invoices" CASCADE;
DROP TABLE IF EXISTS "Notification" CASCADE;
DROP TABLE IF EXISTS "Booking" CASCADE;
DROP TABLE IF EXISTS "Location" CASCADE;
DROP TABLE IF EXISTS "Service" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

-- Legacy pluralized tables
DROP TABLE IF EXISTS "Bookings" CASCADE;
DROP TABLE IF EXISTS "Payments" CASCADE;
DROP TABLE IF EXISTS "Services" CASCADE;
DROP TABLE IF EXISTS "Locations" CASCADE;
DROP TABLE IF EXISTS "Users" CASCADE;

-- TABLE: User

CREATE TABLE IF NOT EXISTS "User" (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255) NOT NULL UNIQUE
);


-- TABLE: Notification
CREATE TABLE IF NOT EXISTS "Notification" (
    notification_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
    message TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notification_user_id ON "Notification"(user_id);

-- TABLE: Service
CREATE TABLE IF NOT EXISTS "Service" (
    service_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    description TEXT
);

-- TABLE: Location
CREATE TABLE IF NOT EXISTS "Location" (
    location_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    description TEXT,
    address VARCHAR(255)
);

-- TABLE: Booking
CREATE TABLE IF NOT EXISTS "Booking" (
    booking_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    user_id INTEGER NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
    service_id INTEGER NOT NULL REFERENCES "Service"(service_id) ON DELETE CASCADE,
    location_id INTEGER NOT NULL REFERENCES "Location"(location_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_booking_user_id ON "Booking"(user_id);
CREATE INDEX IF NOT EXISTS idx_booking_service_id ON "Booking"(service_id);
CREATE INDEX IF NOT EXISTS idx_booking_location_id ON "Booking"(location_id);

-- TABLE: Payment
CREATE TABLE IF NOT EXISTS "Payment" (
    payment_id SERIAL PRIMARY KEY,
    method VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    booking_id INTEGER NOT NULL REFERENCES "Booking"(booking_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_payment_booking_id ON "Payment"(booking_id);

-- TABLE: Invoices
CREATE TABLE IF NOT EXISTS "Invoices" (
    invoice_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    birthday_id VARCHAR(255),
    date DATE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON "Invoices"(user_id);

-- TABLE: Cancellation
CREATE TABLE IF NOT EXISTS "Cancellation" (
    cancellation_id SERIAL PRIMARY KEY,
    booking_id INTEGER NOT NULL UNIQUE REFERENCES "Booking"(booking_id) ON DELETE CASCADE,
    date DATE NOT NULL,
    refunded_amount NUMERIC(10, 2) NOT NULL
);
    
-- TABLE: Reviews
CREATE TABLE IF NOT EXISTS "Reviews" (
    review_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES "User"(user_id) ON DELETE CASCADE,
    service_id INTEGER NOT NULL REFERENCES "Service"(service_id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT
);

CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON "Reviews"(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_service_id ON "Reviews"(service_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON "Reviews"(rating);


