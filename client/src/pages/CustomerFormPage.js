import React, { useEffect, useState } from 'react';
import http from '../api/axios';
import { useNavigate, useParams } from 'react-router-dom';

function CustomerFormPage({ editMode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [payload, setPayload] = useState({
    first_name: '', last_name: '', phone_number: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      setLoading(true);
      http.get(`/customers/${id}`)
        .then(res => {
          const d = res.data.data;
          setPayload({ first_name: d.first_name, last_name: d.last_name, phone_number: d.phone_number });
        })
        .catch(err => {
          console.error(err); alert('Failed to load'); navigate('/');
        })
        .finally(()=>setLoading(false));
    }
  }, [id, navigate]);

  const validate = () => {
    if (!payload.first_name.trim()) return 'First name required';
    if (!payload.last_name.trim()) return 'Last name required';
    if (!/^\d{7,15}$/.test(payload.phone_number)) return 'Phone required (7-15 digits)';
    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    if (v) return alert(v);
    setLoading(true);
    const req = id ? http.put(`/customers/${id}`, payload) : http.post('/customers', payload);
    req.then(res => {
      alert(id ? 'Updated' : 'Created');
      navigate('/');
    }).catch(err => {
      console.error(err);
      alert(err.response?.data?.message || 'Save failed');
    }).finally(()=>setLoading(false));
  };

  return (
    <div>
      <h2>{id ? 'Edit Customer' : 'Create Customer'}</h2>
      <form onSubmit={handleSubmit} style={{ display:'grid', gap: '0.5rem', maxWidth:'480px' }}>
        <input value={payload.first_name} onChange={e=>setPayload(p=>({...p, first_name: e.target.value}))} placeholder="First name" />
        <input value={payload.last_name} onChange={e=>setPayload(p=>({...p, last_name: e.target.value}))} placeholder="Last name" />
        <input value={payload.phone_number} onChange={e=>setPayload(p=>({...p, phone_number: e.target.value}))} placeholder="Phone number" />
        <div style={{ display:'flex', gap:'0.5rem' }}>
          <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={()=>navigate(-1)}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default CustomerFormPage;
