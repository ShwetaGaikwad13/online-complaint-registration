import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE =
  process.env.REACT_APP_API_URL || 'https://online-complaint-backend-gcbn.onrender.com';

const navStyle = {
  backgroundColor: '#1f2428',
  color: '#ffffff',
  padding: '12px 24px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '12px',
};

const navBtnStyle = {
  background: 'transparent',
  color: '#e5e7eb',
  border: '1px solid rgba(255,255,255,0.2)',
  borderRadius: '4px',
  padding: '6px 12px',
  cursor: 'pointer',
  fontSize: '14px',
};

const darkCardStyle = {
  backgroundColor: '#212529',
  color: '#ffffff',
  borderRadius: '8px',
  padding: '28px',
  maxWidth: '520px',
  width: '100%',
  margin: '24px auto',
  boxShadow: '0 6px 20px rgba(0,0,0,0.18)',
};

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '4px',
  border: '1px solid #ced4da',
  marginTop: '4px',
  marginBottom: '12px',
  fontSize: '14px',
  boxSizing: 'border-box',
};

export default function App() {
  const [page, setPage] = useState('landing'); // 'landing' | 'login' | 'signup' | 'dashboard'
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('complaint_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('complaint_token') || '');

  // Auth forms state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'USER',
    department: 'General Support',
  });
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState('register'); // 'register' | 'list'
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    title: '',
    category: 'General',
    description: '',
  });
  const [statusMessage, setStatusMessage] = useState('');
  const [agentInput, setAgentInput] = useState({}); // { [complaintId]: agentIdOrName }
  const [selectedStatus, setSelectedStatus] = useState({}); // { [complaintId]: 'In Progress' | 'Resolved' }

  const authHeaders = useCallback(() => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [token]);

  const fetchComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    setStatusMessage('');
    try {
      const endpoint =
        user?.role === 'AGENT'
          ? `${API_BASE}/api/complaints/assigned`
          : user?.role === 'USER'
          ? `${API_BASE}/api/complaints/my`
          : `${API_BASE}/api/complaints`;

      const res = await axios.get(endpoint, { headers: authHeaders() });
      const list = Array.isArray(res.data) ? res.data : res.data.complaints || [];
      setComplaints(list);
    } catch (err) {
      // Fallback to general complaints endpoint if role-specific route is unavailable
      try {
        const fallback = await axios.get(`${API_BASE}/api/complaints`, {
          headers: authHeaders(),
        });
        const list = Array.isArray(fallback.data)
          ? fallback.data
          : fallback.data.complaints || [];
        setComplaints(list);
      } catch (fallbackErr) {
        setStatusMessage(
          fallbackErr.response?.data?.message ||
            fallbackErr.response?.data?.error ||
            'Could not load complaints.'
        );
      }
    } finally {
      setLoadingComplaints(false);
    }
  }, [user, authHeaders]);

  useEffect(() => {
    if (page === 'dashboard') {
      fetchComplaints();
    }
  }, [page, fetchComplaints]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    try {
      const res = await axios.post(`${API_BASE}/api/auth/login`, loginForm);
      const receivedToken = res.data.token || '';
      const receivedUser = res.data.user || { name: 'User', role: 'USER' };

      setToken(receivedToken);
      setUser(receivedUser);
      if (receivedToken) localStorage.setItem('complaint_token', receivedToken);
      localStorage.setItem('complaint_user', JSON.stringify(receivedUser));

      setPage('dashboard');
      setActiveTab('list');
    } catch (err) {
      setAuthError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Login failed. Check email and password.'
      );
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    try {
      await axios.post(`${API_BASE}/api/auth/register`, signupForm);
      setAuthMessage('Registration successful! Please login with your credentials.');
      setTimeout(() => {
        setPage('login');
      }, 900);
    } catch (err) {
      setAuthError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Registration failed. Check all fields.'
      );
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('complaint_token');
    localStorage.removeItem('complaint_user');
    setPage('landing');
  };

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    try {
      await axios.post(`${API_BASE}/api/complaints`, complaintForm, {
        headers: authHeaders(),
      });
      setComplaintForm({ title: '', category: 'General', description: '' });
      setStatusMessage('Complaint submitted successfully.');
      setActiveTab('list');
      fetchComplaints();
    } catch (err) {
      setStatusMessage(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to submit complaint.'
      );
    }
  };

  const handleStatusUpdate = async (complaintId, nextStatus) => {
    setStatusMessage('');
    const targetStatus = nextStatus || selectedStatus[complaintId] || 'Resolved';
    try {
      await axios.patch(
        `${API_BASE}/api/complaints/${complaintId}/status`,
        { status: targetStatus },
        { headers: authHeaders() }
      );
      setStatusMessage(`Status updated to "${targetStatus}".`);
      fetchComplaints();
    } catch (err) {
      setStatusMessage(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to update status.'
      );
    }
  };

  const handleAssignAgent = async (complaintId) => {
    const agentValue = (agentInput[complaintId] || '').trim();
    if (!agentValue) {
      setStatusMessage('Please enter an Agent ID to assign.');
      return;
    }
    setStatusMessage('');
    try {
      await axios.patch(
        `${API_BASE}/api/complaints/${complaintId}/assign`,
        { assignedAgentId: agentValue, status: 'Assigned' },
        { headers: authHeaders() }
      );
      setStatusMessage('Agent assigned successfully.');
      fetchComplaints();
    } catch (err) {
      setStatusMessage(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Assign route may need backend support or a valid Agent ObjectId.'
      );
    }
  };

  const role = user?.role || 'USER';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#adb5bd', fontFamily: 'sans-serif' }}>
      {/* Top Navbar */}
      <nav style={navStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <strong
            style={{ fontSize: '18px', cursor: 'pointer' }}
            onClick={() => setPage(user ? 'dashboard' : 'landing')}
          >
            ComplaintCare
          </strong>

          {user ? (
            <>
              <span style={{ fontSize: '14px', color: '#d1d5db' }}>
                Hi {role === 'ADMIN' ? 'Admin' : role === 'AGENT' ? 'Agent' : ''}{' '}
                <strong>{user.name}</strong>
              </span>
              <button
                style={navBtnStyle}
                onClick={() => {
                  setPage('dashboard');
                  setActiveTab('register');
                }}
              >
                Complaint Register
              </button>
              <button
                style={navBtnStyle}
                onClick={() => {
                  setPage('dashboard');
                  setActiveTab('list');
                }}
              >
                {role === 'ADMIN'
                  ? 'All Complaints'
                  : role === 'AGENT'
                  ? 'Assigned Complaints'
                  : 'My Complaints'}
              </button>
            </>
          ) : (
            <>
              <button style={navBtnStyle} onClick={() => setPage('landing')}>
                Home
              </button>
              <button style={navBtnStyle} onClick={() => setPage('signup')}>
                SignUp
              </button>
              <button style={navBtnStyle} onClick={() => setPage('login')}>
                Login
              </button>
            </>
          )}
        </div>

        <div>
          {user ? (
            <button
              onClick={handleLogout}
              style={{
                backgroundColor: '#dc3545',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                padding: '7px 14px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Log Out
            </button>
          ) : (
            <button
              onClick={() => setPage('login')}
              style={{
                backgroundColor: '#0d6efd',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                padding: '7px 14px',
                cursor: 'pointer',
              }}
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {/* 1. LANDING PAGE */}
      {page === 'landing' && (
        <div
          style={{
            maxWidth: '960px',
            margin: '48px auto',
            padding: '32px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
          }}
        >
          <div style={{ flex: '1 1 280px', textAlign: 'center' }}>
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                padding: '36px 24px',
                boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>🎧</div>
              <h3 style={{ margin: '0 0 6px', color: '#212529' }}>ComplaintCare Portal</h3>
              <p style={{ margin: 0, color: '#6c757d', fontSize: '14px' }}>
                User • Support Agent • Admin Workflow
              </p>
            </div>
          </div>

          <div style={{ flex: '1 1 360px' }}>
            <h1 style={{ fontSize: '36px', margin: '0 0 12px', color: '#111827' }}>
              Empower Your Team,
            </h1>
            <p style={{ fontSize: '18px', color: '#1f2937', margin: '0 0 24px', lineHeight: 1.5 }}>
              Exceed Customer Expectations: Discover our Online Complaint Registration &amp;
              Resolution System.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setPage('login')}
                style={{
                  backgroundColor: '#0d6efd',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '5px',
                  padding: '11px 20px',
                  fontSize: '15px',
                  cursor: 'pointer',
                }}
              >
                Register Your Complaint
              </button>
              <button
                onClick={() => setPage('signup')}
                style={{
                  backgroundColor: '#212529',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '5px',
                  padding: '11px 20px',
                  fontSize: '15px',
                  cursor: 'pointer',
                }}
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. LOGIN PAGE */}
      {page === 'login' && (
        <div style={{ padding: '24px 16px' }}>
          <div style={darkCardStyle}>
            <h2 style={{ textAlign: 'center', marginTop: 0 }}>
              Login For Registering the Complaint
            </h2>
            <p style={{ textAlign: 'center', color: '#adb5bd', marginBottom: '20px' }}>
              Please enter your Credentials!
            </p>

            {authError && (
              <div
                style={{
                  backgroundColor: '#842029',
                  color: '#f8d7da',
                  padding: '10px',
                  borderRadius: '4px',
                  marginBottom: '14px',
                }}
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <label>Email</label>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                style={inputStyle}
                placeholder="name@example.com"
              />

              <label>Password</label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                style={inputStyle}
                placeholder="Enter password"
              />

              <div style={{ textAlign: 'center', marginTop: '8px' }}>
                <button
                  type="submit"
                  style={{
                    backgroundColor: 'transparent',
                    color: '#fff',
                    border: '1px solid #fff',
                    borderRadius: '5px',
                    padding: '9px 28px',
                    fontSize: '15px',
                    cursor: 'pointer',
                  }}
                >
                  Login
                </button>
              </div>
            </form>

            <p style={{ textAlign: 'center', marginTop: '18px', marginBottom: 0, fontSize: '14px' }}>
              Don&apos;t have an account?{' '}
              <span
                style={{ color: '#6ea8fe', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => {
                  setAuthError('');
                  setAuthMessage('');
                  setPage('signup');
                }}
              >
                SignUp
              </span>
            </p>
          </div>
        </div>
      )}

      {/* 3. REGISTRATION PAGE */}
      {page === 'signup' && (
        <div style={{ padding: '24px 16px' }}>
          <div style={darkCardStyle}>
            <h2 style={{ textAlign: 'center', marginTop: 0 }}>
              SignUp For Registering the Complaint
            </h2>
            <p style={{ textAlign: 'center', color: '#adb5bd', marginBottom: '20px' }}>
              Please enter your Details
            </p>

            {authError && (
              <div
                style={{
                  backgroundColor: '#842029',
                  color: '#f8d7da',
                  padding: '10px',
                  borderRadius: '4px',
                  marginBottom: '14px',
                }}
              >
                {authError}
              </div>
            )}
            {authMessage && (
              <div
                style={{
                  backgroundColor: '#0f5132',
                  color: '#d1e7dd',
                  padding: '10px',
                  borderRadius: '4px',
                  marginBottom: '14px',
                }}
              >
                {authMessage}
              </div>
            )}

            <form onSubmit={handleSignup}>
              <label>Full Name</label>
              <input
                type="text"
                required
                value={signupForm.name}
                onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                style={inputStyle}
                placeholder="Enter full name"
              />

              <label>Email</label>
              <input
                type="email"
                required
                value={signupForm.email}
                onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                style={inputStyle}
                placeholder="Enter email"
              />

              <label>Password</label>
              <input
                type="password"
                required
                value={signupForm.password}
                onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                style={inputStyle}
                placeholder="Create password"
              />

              <label>Mobile No.</label>
              <input
                type="text"
                required
                value={signupForm.phone}
                onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                style={inputStyle}
                placeholder="10-digit mobile number"
              />

              <label>Select User Type</label>
              <select
                value={signupForm.role}
                onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value })}
                style={inputStyle}
              >
                <option value="USER">USER</option>
                <option value="AGENT">AGENT</option>
              </select>

              <div style={{ textAlign: 'center', marginTop: '8px' }}>
                <button
                  type="submit"
                  style={{
                    backgroundColor: 'transparent',
                    color: '#fff',
                    border: '1px solid #fff',
                    borderRadius: '5px',
                    padding: '9px 28px',
                    fontSize: '15px',
                    cursor: 'pointer',
                  }}
                >
                  Register
                </button>
              </div>
            </form>

            <p style={{ textAlign: 'center', marginTop: '18px', marginBottom: 0, fontSize: '14px' }}>
              Had an account?{' '}
              <span
                style={{ color: '#6ea8fe', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => {
                  setAuthError('');
                  setAuthMessage('');
                  setPage('login');
                }}
              >
                Login
              </span>
            </p>
          </div>
        </div>
      )}

      {/* 4, 5, 6. ROLE DASHBOARDS (USER / ADMIN / AGENT) */}
      {page === 'dashboard' && (
        <div style={{ maxWidth: '1100px', margin: '24px auto', padding: '0 16px 36px' }}>
          {statusMessage && (
            <div
              style={{
                backgroundColor: '#fff',
                color: '#111827',
                borderLeft: '4px solid #0d6efd',
                padding: '12px 16px',
                borderRadius: '4px',
                marginBottom: '18px',
              }}
            >
              {statusMessage}
            </div>
          )}

          {/* Register Complaint Form (User / Admin) */}
          {(activeTab === 'register' || role === 'USER') && (
            <div style={darkCardStyle}>
              <h3 style={{ marginTop: 0, textAlign: 'center' }}>Register a New Complaint</h3>
              <form onSubmit={handleCreateComplaint}>
                <label>Title</label>
                <input
                  type="text"
                  required
                  value={complaintForm.title}
                  onChange={(e) =>
                    setComplaintForm({ ...complaintForm, title: e.target.value })
                  }
                  style={inputStyle}
                  placeholder="Short complaint title"
                />

                <label>Category</label>
                <select
                  value={complaintForm.category}
                  onChange={(e) =>
                    setComplaintForm({ ...complaintForm, category: e.target.value })
                  }
                  style={inputStyle}
                >
                  <option value="General">General</option>
                  <option value="Billing">Billing</option>
                  <option value="Technical">Technical</option>
                  <option value="Service">Service</option>
                </select>

                <label>Description</label>
                <textarea
                  rows={3}
                  required
                  value={complaintForm.description}
                  onChange={(e) =>
                    setComplaintForm({ ...complaintForm, description: e.target.value })
                  }
                  style={inputStyle}
                  placeholder="Describe your issue clearly..."
                />

                <div style={{ textAlign: 'center' }}>
                  <button
                    type="submit"
                    style={{
                      backgroundColor: '#198754',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '5px',
                      padding: '9px 22px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                    }}
                  >
                    Submit Complaint
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Complaints Section (Admin / Agent / User Status View) */}
          <div
            style={{
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              padding: '20px',
              marginTop: '20px',
              boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <h3 style={{ margin: 0 }}>
                {role === 'ADMIN'
                  ? 'Admin Dashboard — All Complaints'
                  : role === 'AGENT'
                  ? 'Agent Dashboard — Assigned Complaints'
                  : 'My Complaints & Status'}
              </h3>
              <button
                onClick={fetchComplaints}
                style={{
                  backgroundColor: '#0d6efd',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '6px 14px',
                  cursor: 'pointer',
                }}
              >
                Refresh
              </button>
            </div>

            {loadingComplaints ? (
              <p>Loading complaints...</p>
            ) : complaints.length === 0 ? (
              <p style={{ color: '#6c757d' }}>No complaints found.</p>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '16px',
                }}
              >
                {complaints.map((item) => {
                  const id = item._id || item.id;
                  return (
                    <div
                      key={id}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #dee2e6',
                        borderRadius: '6px',
                        padding: '16px',
                      }}
                    >
                      <h4 style={{ margin: '0 0 8px' }}>{item.title || item.name || 'Complaint'}</h4>
                      <p style={{ margin: '4px 0', fontSize: '14px' }}>
                        <strong>Category:</strong> {item.category || 'General'}
                      </p>
                      <p style={{ margin: '4px 0', fontSize: '14px' }}>
                        <strong>Description:</strong> {item.description || item.comment || '-'}
                      </p>
                      <p style={{ margin: '4px 0', fontSize: '14px' }}>
                        <strong>Status:</strong>{' '}
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: '10px',
                            backgroundColor:
                              item.status === 'Resolved' ? '#d1e7dd' : '#fff3cd',
                            color: item.status === 'Resolved' ? '#0f5132' : '#664d03',
                            fontWeight: 'bold',
                          }}
                        >
                          {item.status || 'Pending'}
                        </span>
                      </p>

                      {/* Agent Status Controls */}
                      {(role === 'AGENT' || role === 'ADMIN') && (
                        <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <select
                            value={selectedStatus[id] || 'Resolved'}
                            onChange={(e) =>
                              setSelectedStatus({ ...selectedStatus, [id]: e.target.value })
                            }
                            style={{ padding: '5px 8px', borderRadius: '4px' }}
                          >
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <button
                            onClick={() => handleStatusUpdate(id)}
                            style={{
                              backgroundColor: '#198754',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '6px 12px',
                              cursor: 'pointer',
                            }}
                          >
                            Update Status
                          </button>
                        </div>
                      )}

                      {/* Admin Assign Agent Control */}
                      {role === 'ADMIN' && (
                        <div style={{ marginTop: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <input
                            type="text"
                            placeholder="Agent ID"
                            value={agentInput[id] || ''}
                            onChange={(e) =>
                              setAgentInput({ ...agentInput, [id]: e.target.value })
                            }
                            style={{
                              padding: '5px 8px',
                              borderRadius: '4px',
                              border: '1px solid #ced4da',
                              flex: '1 1 120px',
                            }}
                          />
                          <button
                            onClick={() => handleAssignAgent(id)}
                            style={{
                              backgroundColor: '#ffc107',
                              color: '#000',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '6px 10px',
                              cursor: 'pointer',
                              fontWeight: 'bold',
                            }}
                          >
                            Assign
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
