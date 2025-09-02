// server/index.js
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Connect to SQLite database
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) {
    console.error(err.message);
  }
  console.log("✅ Connected to the SQLite database.");
});

// ==========================
// CUSTOMER ROUTES
// ==========================

// Create a new customer
app.post("/api/customers", (req, res) => {
  const { first_name, last_name, phone_number } = req.body;
  if (!first_name || !last_name || !phone_number) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const sql = `INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)`;
  db.run(sql, [first_name, last_name, phone_number], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ id: this.lastID, first_name, last_name, phone_number });
  });
});

// Get all customers (with optional search & pagination)
app.get("/api/customers", (req, res) => {
  let { search, page = 1, limit = 10 } = req.query;
  page = parseInt(page);
  limit = parseInt(limit);
  const offset = (page - 1) * limit;

  let sql = "SELECT * FROM customers";
  const params = [];

  if (search) {
    sql += " WHERE first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ?";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  sql += " LIMIT ? OFFSET ?";
  params.push(limit, offset);

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ data: rows });
  });
});

// Get single customer by ID
app.get("/api/customers/:id", (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM customers WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "Customer not found" });
    res.json(row);
  });
});

// Update customer
app.put("/api/customers/:id", (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, phone_number } = req.body;

  const sql = `UPDATE customers SET first_name = ?, last_name = ?, phone_number = ? WHERE id = ?`;
  db.run(sql, [first_name, last_name, phone_number, id], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ updatedID: id });
  });
});

// Delete customer
app.delete("/api/customers/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM customers WHERE id = ?", [id], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ deletedID: id });
  });
});

// ==========================
// ADDRESS ROUTES
// ==========================

// Add new address for a customer
app.post("/api/customers/:id/addresses", (req, res) => {
  const { id } = req.params;
  const { address_details, city, state, pin_code } = req.body;

  if (!address_details || !city || !state || !pin_code) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const sql = `INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)`;
  db.run(sql, [id, address_details, city, state, pin_code], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({
      id: this.lastID,
      customer_id: id,
      address_details,
      city,
      state,
      pin_code,
    });
  });
});

// Get all addresses for a customer
app.get("/api/customers/:id/addresses", (req, res) => {
  const { id } = req.params;
  db.all("SELECT * FROM addresses WHERE customer_id = ?", [id], (err, rows) => {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ data: rows });
  });
});

// Update an address
app.put("/api/addresses/:addressId", (req, res) => {
  const { addressId } = req.params;
  const { address_details, city, state, pin_code } = req.body;

  const sql = `UPDATE addresses SET address_details = ?, city = ?, state = ?, pin_code = ? WHERE id = ?`;
  db.run(sql, [address_details, city, state, pin_code, addressId], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ updatedID: addressId });
  });
});

// Delete an address
app.delete("/api/addresses/:addressId", (req, res) => {
  const { addressId } = req.params;
  db.run("DELETE FROM addresses WHERE id = ?", [addressId], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ deletedID: addressId });
  });
});

// ==========================
// SERVER START
// ==========================
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
