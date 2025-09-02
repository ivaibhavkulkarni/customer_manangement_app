import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import http from '../api/axios';

function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCustomer = () => {
    setLoading(true);
    http.get(`/customers/${id}`)
      .then(res => setCustomer(res.data.data))
      .catch(err => { console.error(err); alert('Failed to load'); navigate('/'); })
      .finally(()=>setLoading(false));
  };

  useEffect(() => { fetchCustomer(); }, [id]);

  const deleteAddress = (addrId) => {
    if (!window.confirm('Delete address?')) return;
    http.delete(`/addresses/${addrId}`)
      .then(()=> fetchCustomer())
      .catch(e => {console.error(e); alert('Failed to delete address');});
  };

  return (
    <div>
      {loading && <div>Loading...</div>}
      {customer && (
        <>
          <h2>{customer.first_name} {customer.last_name} (ID: {customer.id})</h2>
          <p>Phone: {customer.phone_number}</p>

          <section style={{ marginTop:'1rem' }}>
            <h3>Addresses</h3>
            <AddressList addresses={customer.addresses} onDeleted={deleteAddress} onUpdated={fetchCustomer} customerId={customer.id} />
            <AddAddress customerId={customer.id} onAdded={fetchCustomer} />
          </section>

          <div style={{ marginTop: '1rem' }}>
            <button onClick={() => navigate(`/edit/${customer.id}`)}>Edit Customer</button>
            <button onClick={() => {
              if (window.confirm('Delete whole customer?')) {
                http.delete(`/customers/${customer.id}`).then(()=>navigate('/')).catch(e=>alert('Delete failed'));
              }
            }}>Delete Customer</button>
          </div>
        </>
      )}
    </div>
  );
}

function AddressList({ addresses = [], onDeleted, onUpdated }) {
  if (!addresses.length) return <div>No addresses</div>;
  return (
    <div style={{ display:'grid', gap:'0.5rem' }}>
      {addresses.map(a => (
        <div key={a.id} style={{ border: '1px solid #ccc', padding: '0.5rem' }}>
          <div><strong>{a.is_primary ? '[Primary] ' : ''}</strong>{a.address_details}</div>
          <div>{a.city}, {a.state} - {a.pin_code}</div>
          <div style={{ marginTop:'0.5rem' }}>
            <button onClick={() => {
              // toggle primary
              http.put(`/addresses/${a.id}`, { is_primary: a.is_primary ? 0 : 1 })
                .then(()=> onUpdated())
                .catch(()=> alert('Failed to update'));
            }}>{a.is_primary ? 'Unset Primary' : 'Make Primary'}</button>

            <button onClick={() => {
              const newDetails = prompt('Edit address details', a.address_details);
              if (!newDetails) return;
              http.put(`/addresses/${a.id}`, { address_details: newDetails }).then(()=> onUpdated()).catch(()=>alert('Failed'));
            }}>Edit</button>

            <button onClick={() => onDeleted(a.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function AddAddress({ customerId, onAdded }) {
  const [form, setForm] = useState({ address_details:'', city:'', state:'', pin_code:'', is_primary: false });
  const [loading, setLoading] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    // minimal client validation
    if (!form.address_details.trim() || !form.city.trim() || !form.state.trim() || !form.pin_code.trim()) {
      return alert('All fields required');
    }
    setLoading(true);
    http.post(`/customers/${customerId}/addresses`, { ...form, is_primary: form.is_primary ? 1 : 0 })
      .then(()=> { setForm({ address_details:'', city:'', state:'', pin_code:'', is_primary:false }); onAdded(); })
      .catch(e=> { console.error(e); alert('Add address failed'); })
      .finally(()=>setLoading(false));
  };

  return (
    <form onSubmit={submit} style={{ marginTop:'0.5rem', display:'grid', gap:'0.5rem' }}>
      <input placeholder="Address details" value={form.address_details} onChange={e=>setForm(f=>({...f, address_details: e.target.value}))} />
      <input placeholder="City" value={form.city} onChange={e=>setForm(f=>({...f, city: e.target.value}))} />
      <input placeholder="State" value={form.state} onChange={e=>setForm(f=>({...f, state: e.target.value}))} />
      <input placeholder="Pin code" value={form.pin_code} onChange={e=>setForm(f=>({...f, pin_code: e.target.value}))} />
      <label><input type="checkbox" checked={form.is_primary} onChange={e=>setForm(f=>({...f, is_primary: e.target.checked}))} /> Primary</label>
      <button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add Address'}</button>
    </form>
  );
}

export default CustomerDetailPage;
