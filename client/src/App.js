import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import CustomerListPage from './pages/CustomerListPage';
import CustomerFormPage from './pages/CustomerFormPage';
import CustomerDetailPage from './pages/CustomerDetailPage';

function App() {
  return (
    <div className="app">
      <nav style={{ padding: '1rem', background: '#0f172a', color: '#fff', display: 'flex', gap: '1rem' }}>
        <Link to="/" style={{ color: '#fff', textDecoration: 'none' }}>Customers</Link>
        <Link to="/create" style={{ color: '#fff', textDecoration: 'none' }}>Create Customer</Link>
      </nav>

      <main style={{ padding: '1rem' }}>
        <Routes>
          <Route path="/" element={<CustomerListPage />} />
          <Route path="/create" element={<CustomerFormPage />} />
          <Route path="/edit/:id" element={<CustomerFormPage editMode />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
