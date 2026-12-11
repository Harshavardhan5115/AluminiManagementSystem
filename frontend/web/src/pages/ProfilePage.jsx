import React, { useEffect, useState } from 'react';
import { profileApi } from '../api/client.js';
import { LoadingState } from '../components/LoadingState.jsx';

export default function ProfilePage({ user, onUpdateUser, notify }) {
  const [loading, setLoading] = useState(user.usertype === 'alumni' && Boolean(user.roll_no));
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    roll_no: user.roll_no || '',
    name: user.name || '',
    phone: user.phone || '',
    department: user.department || '',
    company: '',
    location: '',
    batch_year: '',
    address: user.address || '',
    cgpa: user.cgpa || '',
    interests: user.interests || '',
  });

  useEffect(() => {
    if (user.usertype === 'alumni' && user.roll_no) {
      setLoading(true);
      profileApi
        .getAlumni(user.roll_no)
        .then((res) => {
          const p = res.profile || res.alumni || res.user || res;
          if (p && p.name) {
            setForm((f) => ({
              ...f,
              name: p.name || f.name,
              company: p.company || '',
              location: p.location || '',
              department: p.department || f.department,
              batch_year: p.batch_year || '',
            }));
          }
        })
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let res;
      if (user.usertype === 'alumni') {
        res = await profileApi.updateAlumni({
          roll_no: form.roll_no,
          name: form.name,
          company: form.company,
          location: form.location,
          department: form.department,
          batch_year: form.batch_year,
        });
      } else {
        res = await profileApi.updateStudent({
          roll_no: form.roll_no,
          name: form.name,
          phone: form.phone,
          department: form.department,
          address: form.address,
          cgpa: form.cgpa,
          interests: form.interests,
        });
      }
      if (res.status) {
        notify('Profile updated!', 'success');
        onUpdateUser({ ...user, name: form.name, phone: form.phone });
      } else {
        notify(res.message || 'Update failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading profile..." />;
  }

  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <div className="card-header">
        <h3 className="card-title">My Profile</h3>
        <span className="badge badge-primary">{user.usertype}</span>
      </div>
      <form onSubmit={handleSave}>
        <div className="form-row">
          <div className="form-group">
            <label>Roll No</label>
            <input className="form-control" disabled value={form.roll_no} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input className="form-control" disabled value={user.email} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Department</label>
            <input className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
        </div>
        {user.usertype === 'alumni' ? (
          <>
            <div className="form-row">
              <div className="form-group">
                <label>Company</label>
                <input className="form-control" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Batch Year</label>
              <input className="form-control" value={form.batch_year} onChange={(e) => setForm({ ...form, batch_year: e.target.value })} />
            </div>
          </>
        ) : (
          <>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label>CGPA</label>
                <input className="form-control" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Interests</label>
              <input className="form-control" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} />
            </div>
          </>
        )}
        {user.usertype !== 'admin' && (
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        )}
      </form>
    </div>
  );
}
