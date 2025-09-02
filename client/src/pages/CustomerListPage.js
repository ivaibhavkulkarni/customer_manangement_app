import React, { useEffect, useState, useCallback } from 'react';
import http from '../api/axios';
import { useNavigate } from 'react-router-dom';

function CustomerListPage() {
  const [customers, setCustomers] = useState([]);
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [pin, setPin] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('DESC');
  const navigate = useNavigate();

  const fetchCustomers = useCallback(() => {
    const params = { q, city, state: stateFilter, pin_code: pin, page, limit, sortBy, order };
    http.get('/customers', { params })
      .then(res => {
        setCustomers(res.data.data || []);
        setTotal(res.data.meta?.total || 0);
      })
      .catch(err => {
        console.error(err);
        alert('Failed to fetch customers');
      });
  }, [q, city, stateFilter, pin, page, limit, sortBy, order]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const clearFilters = () => {
    setQ(''); setCity(''); setStateFilter(''); setPin(''); setPage(1);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Confirm delete customer ID ' + id + '?')) return;
    http.delete(`/customers/${id}`)
      .then(() => {
        alert('Deleted');
        fetchCustomers();
      }).catch(e => {
        console.error(e);
        alert('Delete failed');
      });
  };

  return (
    <div>
      <h1>Customers</h1>

      <div style={{ display:'flex', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
        <input placeholder="Search name / phone" value={q} onChange={e=>setQ(e.target.value)} />
        <input placeholder="City" value={city} onChange={e=>setCity(e.target.value)} />
        <input placeholder="State" value={stateFilter} onChange={e=>setStateFilter(e.target.value)} />
        <input placeholder="Pin code" value={pin} onChange={e=>setPin(e.target.value)} />
        <button onClick={() => { setPage(1); fetchCustomers(); }}>Search</button>
        <button onClick={clearFilters}>Clear</button>

        <div style={{ marginLeft: 'auto' }}>
          <label>Sort:</label>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
            <option value="created_at">Newest</option>
            <option value="first_name">First Name</option>
          </select>
          <select value={order} onChange={e=>setOrder(e.target.value)}>
            <option value="DESC">DESC</option>
            <option value="ASC">ASC</option>
          </select>
        </div>
      </div>

      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Phone</th><th>Addresses</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.map(c=>(
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.first_name} {c.last_name}</td>
              <td>{c.phone_number}</td>
              <td>{c.addresses_count}</td>
              <td>
                <button onClick={()=>navigate(`/customers/${c.id}`)}>View</button>
                <button onClick={()=>navigate(`/edit/${c.id}`)}>Edit</button>
                <button onClick={()=>handleDelete(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {customers.length===0 && <tr><td colSpan="5">No customers</td></tr>}
        </tbody>
      </table>

      <div style={{ marginTop: '1rem', display:'flex', gap:'1rem', alignItems:'center' }}>
        <button disabled={page<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Prev</button>
        <span>Page {page} — {total} total</span>
        <button disabled={page*limit >= total} onClick={()=>setPage(p=>p+1)}>Next</button>
      </div>
    </div>
  );
}

export default CustomerListPage;
