-- =====================================
-- 1. RESTAURANTS
-- =====================================

CREATE TABLE IF NOT EXISTS restaurants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id),
    name VARCHAR(150) NOT NULL,
    address TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- 2. DELIVERY PARTNER PROFILES
-- =====================================

CREATE TABLE IF NOT EXISTS delivery_partner_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id),
    vehicle_type VARCHAR(50),
    vehicle_number VARCHAR(50) UNIQUE,
    availability_status VARCHAR(30) DEFAULT 'offline'
        CHECK (availability_status IN ('online', 'offline', 'busy'))
);

-- =====================================
-- 3. ADDRESSES
-- =====================================

CREATE TABLE IF NOT EXISTS addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    address_line TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7)
);

-- =====================================
-- 4. CATEGORIES
-- =====================================

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    image_url TEXT
);

-- =====================================
-- 5. FOOD ITEMS
-- =====================================

CREATE TABLE IF NOT EXISTS food_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    category_id UUID REFERENCES categories(id),
    name VARCHAR(150) NOT NULL,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    is_available BOOLEAN DEFAULT TRUE
);

-- =====================================
-- 6. RESTAURANT DOCUMENTS
-- =====================================

CREATE TABLE IF NOT EXISTS restaurant_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    document_type VARCHAR(100) NOT NULL,
    document_url TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected'))
);

-- =====================================
-- 7. CARTS
-- =====================================

CREATE TABLE IF NOT EXISTS carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    UNIQUE (customer_id, restaurant_id)
);

-- =====================================
-- 8. CART ITEMS
-- =====================================

CREATE TABLE IF NOT EXISTS cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    food_item_id UUID NOT NULL REFERENCES food_items(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    UNIQUE (cart_id, food_item_id)
);

-- =====================================
-- 9. ORDERS
-- =====================================

CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    address_id UUID NOT NULL REFERENCES addresses(id),
    total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'placed'
        CHECK (status IN (
            'placed',
            'accepted',
            'rejected',
            'preparing',
            'ready',
            'out_for_delivery',
            'delivered',
            'cancelled'
        )),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- 10. ORDER ITEMS
-- =====================================

CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    food_item_id UUID REFERENCES food_items(id),
    food_name VARCHAR(150) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0)
);

-- =====================================
-- 11. PAYMENTS
-- =====================================

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (payment_status IN (
            'pending', 'success', 'failed', 'refunded'
        )),
    transaction_id VARCHAR(255) UNIQUE
);

-- =====================================
-- 12. DELIVERY ASSIGNMENTS
-- =====================================

CREATE TABLE IF NOT EXISTS delivery_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    delivery_partner_id UUID REFERENCES delivery_partner_profiles(user_id),
    assigned_by UUID REFERENCES users(id),
    status VARCHAR(30) NOT NULL DEFAULT 'assigned'
        CHECK (status IN (
            'assigned',
            'accepted',
            'rejected',
            'picked_up',
            'delivered',
            'cancelled'
        )),
    assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- 13. DELIVERY PARTNER LOCATIONS
-- =====================================

CREATE TABLE IF NOT EXISTS delivery_partner_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delivery_partner_id UUID NOT NULL UNIQUE
        REFERENCES delivery_partner_profiles(user_id),
    latitude DECIMAL(10,7) NOT NULL,
    longitude DECIMAL(10,7) NOT NULL,
    last_updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- 14. ORDER STATUS HISTORY
-- =====================================

CREATE TABLE IF NOT EXISTS order_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    status VARCHAR(30) NOT NULL,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- =====================================
-- 15. REVIEWS
-- =====================================

CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL UNIQUE REFERENCES orders(id),
    customer_id UUID NOT NULL REFERENCES users(id),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id),
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT
);

-- =====================================
-- INDEXES
-- =====================================

CREATE INDEX IF NOT EXISTS idx_restaurants_owner
ON restaurants(owner_id);

CREATE INDEX IF NOT EXISTS idx_food_items_restaurant
ON food_items(restaurant_id);

CREATE INDEX IF NOT EXISTS idx_addresses_user
ON addresses(user_id);

CREATE INDEX IF NOT EXISTS idx_orders_customer
ON orders(customer_id);

CREATE INDEX IF NOT EXISTS idx_orders_restaurant
ON orders(restaurant_id);

CREATE INDEX IF NOT EXISTS idx_order_items_order
ON order_items(order_id);

CREATE INDEX IF NOT EXISTS idx_delivery_assignments_order
ON delivery_assignments(order_id);

CREATE INDEX IF NOT EXISTS idx_order_status_history_order
ON order_status_history(order_id);

-- =====================================
-- ENABLE ROW LEVEL SECURITY
-- =====================================

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_partner_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_partner_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;



