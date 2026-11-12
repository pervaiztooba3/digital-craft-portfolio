const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, 'data');
const TRYON_DIR = path.join(DATA_DIR, 'tryons');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(TRYON_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'fashionai.db'));

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        image_url TEXT NOT NULL,
        thumb_url TEXT NOT NULL,
        price REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tryon_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER,
        user_image TEXT,
        result_image TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
`);

const seedProducts = [
    {
        name: 'Classic Denim Jacket',
        category: 'Jacket',
        image_url: '/images/garments/jacket.svg',
        thumb_url: '/images/garments/jacket.svg',
        price: 49.99
    },
    {
        name: 'Casual Slim Fit Shirt',
        category: 'Shirt',
        image_url: '/images/garments/shirt.svg',
        thumb_url: '/images/garments/shirt.svg',
        price: 29.99
    },
    {
        name: 'Summer Floral Dress',
        category: 'Dress',
        image_url: '/images/garments/dress.svg',
        thumb_url: '/images/garments/dress.svg',
        price: 39.99
    },
    {
        name: 'Black Slim Jeans',
        category: 'Pants',
        image_url: '/images/garments/jeans.svg',
        thumb_url: '/images/garments/jeans.svg',
        price: 34.99
    }
];

const count = db.prepare('SELECT COUNT(*) AS total FROM products').get();
if (!count || count.total === 0) {
    const insert = db.prepare(
        'INSERT INTO products (name, category, image_url, thumb_url, price) VALUES (?, ?, ?, ?, ?)'
    );
    for (const product of seedProducts) {
        insert.run(product.name, product.category, product.image_url, product.thumb_url, product.price);
    }
}

module.exports = { db, DATA_DIR, TRYON_DIR };
