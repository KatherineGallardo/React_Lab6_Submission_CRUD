import React, { useEffect, useState } from "react";
import "../App.css";

const API_BASE = "http://localhost:4000/api/employees";

// helpers to convert between backend shape <-> frontend shape
const toUiEmployee = (row) => ({
  id: row.employee_id,
  firstName: row.first_name,
  lastName: row.last_name,
  email: row.email,
  birthdate: row.birthdate ? row.birthdate.slice(0, 10) : "", // "YYYY-MM-DD"
  salary: row.salary, // keep as string to match your inputs/table
});

const toApiPayload = (form) => ({
  first_name: form.firstName.trim(),
  last_name: form.lastName.trim(),
  email: form.email.trim(),
  birthdate: form.birthdate, // "YYYY-MM-DD"
  salary: form.salary, // string ok; DB can cast
});

const EmployeeManagement = () => {
  // READ: fetched employees
  const [employees, setEmployees] = useState([]);

  // status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // form state (used for both Add + Edit)
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    birthdate: "",
    salary: "",
  });

  // track whether we are editing an existing employee
  const [editingId, setEditingId] = useState(null);

  const fetchEmployees = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error(`GET failed: ${res.status}`);

      const data = await res.json();
      setEmployees(Array.isArray(data) ? data.map(toUiEmployee) : []);
    } catch (err) {
      console.error(err);
      setError("Could not load employees. Check backend + CORS + console.");
    } finally {
      setLoading(false);
    }
  };

  // initial READ
  useEffect(() => {
    fetchEmployees();
  }, []);

  // keep inputs controlled
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // reset the form and exit edit mode
  const resetForm = () => {
    setForm({ firstName: "", lastName: "", email: "", birthdate: "", salary: "" });
    setEditingId(null);
    setError("");
  };

  const validate = () => {
    if (!form.firstName || !form.lastName || !form.email || !form.birthdate || !form.salary) {
      alert("Please fill out all fields.");
      return false;
    }
    return true;
  };

  // CREATE or UPDATE depending on editingId
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setError("");

    try {
      if (editingId === null) {
        // CREATE
        const res = await fetch(API_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toApiPayload(form)),
        });

        if (!res.ok) throw new Error(`POST failed: ${res.status}`);

        // simplest + safest: re-fetch list (keeps UI consistent with DB)
        await fetchEmployees();
        resetForm();
        return;
      }

      // UPDATE
      const res = await fetch(`${API_BASE}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toApiPayload(form)),
      });

      if (!res.ok) throw new Error(`PUT failed: ${res.status}`);

      await fetchEmployees();
      resetForm();
    } catch (err) {
      console.error(err);
      setError("Save failed. Check backend route + request payload in Network tab.");
    }
  };

  // put a row into edit mode (pre-fill the form)
  const handleEdit = (employee) => {
    setEditingId(employee.id);
    setForm({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      birthdate: employee.birthdate,
      salary: employee.salary,
    });
    setError("");
  };

  // DELETE
  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this employee?");
    if (!confirmed) return;

    setError("");

    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`DELETE failed: ${res.status}`);

      await fetchEmployees();

      if (editingId === id) resetForm();
    } catch (err) {
      console.error(err);
      setError("Delete failed. Check backend route + console.");
    }
  };

  return (
    <main className="main-containers">
      <h1 className="page-title">Employee Management</h1>

      {/* status */}
      {loading && <p>Loading...</p>}
      {error && <p className="error-text">{error}</p>}

      {/* READ: Employee List */}
      <section className="main-containers">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h2 style={{ margin: 0 }}>Employee List</h2>
          <button type="button" className="btn btn-secondary" onClick={fetchEmployees}>
            Refresh
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Email</th>
                <th>Birthdate</th>
                <th>Salary</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>

            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No employees yet. Add one below.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.firstName}</td>
                    <td>{emp.lastName}</td>
                    <td>{emp.email}</td>
                    <td>{emp.birthdate}</td>
                    <td>{emp.salary}</td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleEdit(emp)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => handleDelete(emp.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* CREATE / UPDATE: Form */}
      <section className="main-containers">
        <h2>{editingId === null ? "Add New Employee" : "Edit Employee"}</h2>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="firstName">First Name</label>
            <input
              className="input"
              type="text"
              id="firstName"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="lastName">Last Name</label>
            <input
              className="input"
              type="text"
              id="lastName"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              className="input"
              type="email"
              id="email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="birthdate">Birthdate</label>
            <input
              className="input"
              type="date"
              id="birthdate"
              name="birthdate"
              value={form.birthdate}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="salary">Salary</label>
            <input
              className="input"
              type="number"
              step="0.01"
              id="salary"
              name="salary"
              value={form.salary}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {editingId === null ? "Add Employee" : "Save Changes"}
            </button>

            {editingId !== null && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}

            <button type="button" className="btn btn-ghost" onClick={resetForm}>
              Clear
            </button>
          </div>
        </form>
      </section>
    </main>
  );
};

export default EmployeeManagement;