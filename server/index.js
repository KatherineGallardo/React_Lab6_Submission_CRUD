// load core dependencies
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

// IMPORTANT: load environment variables BEFORE importing db
dotenv.config();

// now import the database pool
const pool = require("./db");

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// change only if your table is not literally called "employees"
const TABLE = "employees";

// --------------------
// READ ALL EMPLOYEES
// --------------------
app.get("/api/employees", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT employee_id, first_name, last_name, email, birthdate, salary FROM ${TABLE}`
    );

    res.json(rows);
  } catch (err) {
    console.error("READ ERROR:", err);
    res.status(500).json({ message: "Error fetching employees" });
  }
});

// --------------------
// CREATE EMPLOYEE
// --------------------
app.post("/api/employees", async (req, res) => {
  try {
    const { first_name, last_name, email, birthdate, salary } = req.body;

    if (!first_name || !last_name || !email || !birthdate || salary === undefined) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const [result] = await pool.query(
      `INSERT INTO ${TABLE} 
       (first_name, last_name, email, birthdate, salary) 
       VALUES (?, ?, ?, ?, ?)`,
      [first_name, last_name, email, birthdate, salary]
    );

    res.status(201).json({
      employee_id: result.insertId,
      first_name,
      last_name,
      email,
      birthdate,
      salary,
    });
  } catch (err) {
    console.error("CREATE ERROR:", err);
    res.status(500).json({ message: "Error creating employee" });
  }
});

// --------------------
// UPDATE EMPLOYEE
// --------------------
app.put("/api/employees/:id", async (req, res) => {
  try {
    const employee_id = Number(req.params.id);
    const { first_name, last_name, email, birthdate, salary } = req.body;

    const [result] = await pool.query(
      `UPDATE ${TABLE} 
       SET first_name=?, last_name=?, email=?, birthdate=?, salary=? 
       WHERE employee_id=?`,
      [first_name, last_name, email, birthdate, salary, employee_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json({
      employee_id,
      first_name,
      last_name,
      email,
      birthdate,
      salary,
    });
  } catch (err) {
    console.error("UPDATE ERROR:", err);
    res.status(500).json({ message: "Error updating employee" });
  }
});

// --------------------
// DELETE EMPLOYEE
// --------------------
app.delete("/api/employees/:id", async (req, res) => {
  try {
    const employee_id = Number(req.params.id);

    const [result] = await pool.query(
      `DELETE FROM ${TABLE} WHERE employee_id=?`,
      [employee_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).json({ message: "Error deleting employee" });
  }
});

// --------------------
// START SERVER
// --------------------
const PORT = 4000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});