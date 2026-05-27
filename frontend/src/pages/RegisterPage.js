import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: '', email: '', first_name: '', last_name: '',
    password: '', password2: '', role: 'student', institution: '',
  });

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) {
      return toast.error('Passwords do not match');
    }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      const errors = err.response?.data;
      if (errors && typeof errors === 'object') {
        Object.entries(errors).forEach(([k, v]) => toast.error(`${k}: ${v}`));
      } else {
        toast.error('Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="auth-logo">🛡️ SafeSchool</div>
        <h1>Create Account</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input value={form.first_name} onChange={update('first_name')} placeholder="John" />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input value={form.last_name} onChange={update('last_name')} placeholder="Doe" />
            </div>
          </div>

          <div className="form-group">
            <label>Username *</label>
            <input value={form.username} onChange={update('username')} placeholder="username" required />
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input type="email" value={form.email} onChange={update('email')} placeholder="you@school.edu" required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Role *</label>
              <select value={form.role} onChange={update('role')}>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label>Institution</label>
              <input value={form.institution} onChange={update('institution')} placeholder="School name" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Password *</label>
              <input type="password" value={form.password} onChange={update('password')} required />
            </div>
            <div className="form-group">
              <label>Confirm Password *</label>
              <input type="password" value={form.password2} onChange={update('password2')} required />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
