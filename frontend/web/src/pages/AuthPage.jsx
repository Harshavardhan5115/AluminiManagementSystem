import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { authApi } from '../api/client.js';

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await authApi.login(form.email, form.password);
        if (res.status && res.user) {
          notify('Login successful!', 'success');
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
          notify(res.message || 'Registered successfully! Please log in.', 'success');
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
            <h1>Alumni Portal</h1>
            <p>Connect students, alumni & administration</p>
          </div>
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

        {mode !== 'login' && (
          <div className="tabs">
            {['student', 'alumni', 'admin'].map((r) => (
              <button
                key={r}
                type="button"
                className={`tab-btn ${role === r ? 'active' : ''}`}
                onClick={() => setRole(r)}
                style={{ textTransform: 'capitalize' }}
              >
                {r}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label>Full Name</label>
                <input className="form-control" required value={form.name} onChange={setField('name')} placeholder="Enter full name" />
              </div>
              {role !== 'admin' && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Roll No</label>
                    <input className="form-control" required value={form.roll_no} onChange={setField('roll_no')} placeholder="e.g. 192210070" />
                  </div>
                  <div className="form-group">
                    <label>Department</label>
                    <input className="form-control" required value={form.department} onChange={setField('department')} placeholder="e.g. CSE" />
                  </div>
                </div>
              )}
              {(role === 'alumni' || role === 'admin') && (
                <div className="form-group">
                  <label>Phone</label>
                  <input className="form-control" required value={form.phone} onChange={setField('phone')} placeholder="Phone number" />
                </div>
              )}
              {role === 'student' && (
                <div className="form-group">
                  <label>Year</label>
                  <input className="form-control" required value={form.year} onChange={setField('year')} placeholder="e.g. 3rd year" />
                </div>
              )}
              {role === 'alumni' && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Graduation Year</label>
                    <input className="form-control" required value={form.graduation_year} onChange={setField('graduation_year')} placeholder="e.g. 2022" />
                  </div>
                  <div className="form-group">
                    <label>Degree</label>
                    <input className="form-control" required value={form.degree} onChange={setField('degree')} placeholder="e.g. BE / B.Tech" />
                  </div>
                </div>
              )}
            </>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input type="email" className="form-control" required value={form.email} onChange={setField('email')} placeholder="you@example.com" />
          </div>

          {mode !== 'forgot' ? (
            <div className="form-group">
              <label>Password</label>
              <input type="password" className="form-control" required value={form.password} onChange={setField('password')} placeholder="••••••••" />
            </div>
          ) : (
            <div className="form-group">
              <label>New Password</label>
              <input type="password" className="form-control" required value={form.new_password} onChange={setField('new_password')} placeholder="Enter new password" />
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 6 }} disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
