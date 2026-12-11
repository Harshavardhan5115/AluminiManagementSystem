import React, { useState } from 'react';
import { GraduationCap, ShieldCheck, Users, UserCheck } from 'lucide-react';
import { authApi } from '../api/client.js';

const PORTALS = [
  { id: 'student', label: 'Student', desc: 'Events, Jobs & Mentorship', icon: Users },
  { id: 'alumni', label: 'Alumni', desc: 'Referrals, Mentorship & Network', icon: UserCheck },
  { id: 'admin', label: 'Admin', desc: 'Manage Portal & Approvals', icon: ShieldCheck },
];

export default function AuthPage({ onLogin, notify }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [role, setRole] = useState('student'); // 'student' | 'alumni' | 'admin'
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    roll_no: '',
    phone: '',
    department: '',
    year: '',
    graduation_year: '',
    degree: '',
    new_password: '',
  });

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const activePortal = PORTALS.find((p) => p.id === role) || PORTALS[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await authApi.login(form.email, form.password);
        if (res.status && res.user) {
          const actualRole = (res.user.usertype || '').toLowerCase();
          if (actualRole !== role) {
            notify(`Access Denied: This account is '${actualRole}', not '${role}'. Please switch to the ${actualRole} portal.`, 'error');
            return;
          }
          notify(`Welcome to the ${activePortal.label} Portal!`, 'success');
          onLogin(res.user);
        } else {
          notify(res.message || 'Login failed', 'error');
        }
      } else if (mode === 'register') {
        let res;
        if (role === 'student') {
          res = await authApi.registerStudent({
            roll_no: form.roll_no,
            name: form.name,
            email: form.email,
            phone: form.phone,
            year: form.year,
            department: form.department,
            password: form.password,
          });
        } else if (role === 'alumni') {
          res = await authApi.registerAlumni({
            roll_no: form.roll_no,
            name: form.name,
            email: form.email,
            phone: form.phone,
            graduation_year: form.graduation_year,
            degree: form.degree,
            department: form.department,
            password: form.password,
          });
        } else {
          res = await authApi.registerAdmin({
            name: form.name,
            email: form.email,
            phone: form.phone,
            password: form.password,
          });
        }
        if (res.status) {
          notify(res.message || 'Registered successfully! Please sign in.', 'success');
          setMode('login');
        } else {
          notify(res.message || 'Registration failed', 'error');
        }
      } else {
        const res = await authApi.resetPasswordDirect(form.email, form.new_password, role);
        if (res.status) {
          notify(res.message || 'Password reset successfully!', 'success');
          setMode('login');
        } else {
          notify(res.message || 'Password reset failed', 'error');
        }
      }
    } catch (err) {
      notify(err.message || 'Network error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1>Alumni Management Portal</h1>
            <p>Select your portal to sign in or register</p>
          </div>
        </div>

        <div className="tabs" style={{ marginBottom: 14 }}>
          {PORTALS.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                type="button"
                className={`tab-btn ${role === p.id ? 'active' : ''}`}
                onClick={() => setRole(p.id)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Icon size={15} />
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        <div
          style={{
            background: 'var(--primary-soft)',
            color: 'var(--primary)',
            padding: '8px 12px',
            borderRadius: 9,
            fontSize: '0.84rem',
            fontWeight: 600,
            marginBottom: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{activePortal.label} Portal</span>
          <span style={{ fontWeight: 500, fontSize: '0.78rem' }}>{activePortal.desc}</span>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => setMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => setMode('register')}
          >
            Register
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'forgot' ? 'active' : ''}`}
            onClick={() => setMode('forgot')}
          >
            Reset
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label>Full Name<span className="req-star">*</span></label>
                <input className="form-control" required value={form.name} onChange={setField('name')} placeholder="Enter full name" />
              </div>
              {role !== 'admin' && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Roll No<span className="req-star">*</span></label>
                    <input className="form-control" required value={form.roll_no} onChange={setField('roll_no')} placeholder="e.g. 192210070" />
                  </div>
                  <div className="form-group">
                    <label>Department<span className="req-star">*</span></label>
                    <input className="form-control" required value={form.department} onChange={setField('department')} placeholder="e.g. CSE" />
                  </div>
                </div>
              )}
              <div className="form-group">
                <label>Phone<span className="req-star">*</span></label>
                <input className="form-control" required value={form.phone} onChange={setField('phone')} placeholder="Phone number" />
              </div>
              {role === 'student' && (
                <div className="form-group">
                  <label>Year<span className="req-star">*</span></label>
                  <input className="form-control" required value={form.year} onChange={setField('year')} placeholder="e.g. 3rd year" />
                </div>
              )}
              {role === 'alumni' && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Graduation Year<span className="req-star">*</span></label>
                    <input className="form-control" required value={form.graduation_year} onChange={setField('graduation_year')} placeholder="e.g. 2022" />
                  </div>
                  <div className="form-group">
                    <label>Degree<span className="req-star">*</span></label>
                    <input className="form-control" required value={form.degree} onChange={setField('degree')} placeholder="e.g. BE / B.Tech" />
                  </div>
                </div>
              )}
            </>
          )}

          <div className="form-group">
            <label>{activePortal.label} Email<span className="req-star">*</span></label>
            <input type="email" className="form-control" required value={form.email} onChange={setField('email')} placeholder="you@example.com" />
          </div>

          {mode !== 'forgot' ? (
            <div className="form-group">
              <label>Password<span className="req-star">*</span></label>
              <input type="password" className="form-control" required value={form.password} onChange={setField('password')} placeholder="••••••••" />
            </div>
          ) : (
            <div className="form-group">
              <label>New Password<span className="req-star">*</span></label>
              <input type="password" className="form-control" required value={form.new_password} onChange={setField('new_password')} placeholder="Enter new password" />
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 6 }} disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? `Sign In to ${activePortal.label} Portal`
              : mode === 'register'
              ? `Register as ${activePortal.label}`
              : `Reset ${activePortal.label} Password`}
          </button>
        </form>
      </div>
    </div>
  );
}
