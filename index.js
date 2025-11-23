const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// --- Products API ---

// Get all products
app.get('/api/products', (req, res) => {
    db.all('SELECT * FROM products', [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

// Add a product
app.post('/api/products', (req, res) => {
    const { name, price, stock, category } = req.body;
    const sql = 'INSERT INTO products (name, price, stock, category) VALUES (?,?,?,?)';
    const params = [name, price, stock, category];
    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: 'success',
            data: { id: this.lastID, name, price, stock, category }
        });
    });
});

// --- Bills API ---

// Get all bills
app.get('/api/bills', (req, res) => {
    db.all('SELECT * FROM bills ORDER BY date DESC', [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

// Create a new bill
app.post('/api/bills', (req, res) => {
    const { customer_name, date, total_amount, status, items } = req.body;

    const insertBill = 'INSERT INTO bills (customer_name, date, total_amount, status) VALUES (?,?,?,?)';
    db.run(insertBill, [customer_name, date, total_amount, status], function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        const billId = this.lastID;

        // Insert items
        const insertItem = 'INSERT INTO bill_items (bill_id, product_id, quantity, price_at_sale) VALUES (?,?,?,?)';
        items.forEach(item => {
            db.run(insertItem, [billId, item.product_id, item.quantity, item.price_at_sale]);

            // Update stock
            db.run('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
        });

        res.json({ message: 'success', id: billId });
    });
});

// --- Analytics API ---

// Get revenue data
app.get('/api/analytics', (req, res) => {
    // Simple aggregation: Revenue by Date
    const sql = `
    SELECT date, SUM(total_amount) as daily_revenue 
    FROM bills 
    WHERE status = 'Paid' 
    GROUP BY date 
    ORDER BY date ASC
  `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
