import React, { useEffect, useState } from 'react';
import { UserCheck, Check, X } from 'lucide-react';
import { mentorshipApi } from '../api/client.js';
import { LoadingState, SkeletonGrid } from '../components/LoadingState.jsx';

const statusBadge = (s) => {
  if (s === 'approved') return 'badge-success';
  if (s === 'rejected') return 'badge-danger';
  return 'badge-warning';
};

export default function MentorshipPage({ user, notify }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mentors, setMentors] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [mentees, setMentees] = useState([]);
  const [myMentorStatus, setMyMentorStatus] = useState(null);
  const [applyForm, setApplyForm] = useState({ mentorship_field: '', working_hours: '1-2 hours / week', mentorship_style: 'One to one' });
  const [reqModal, setReqModal] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      if (user.usertype === 'admin') {
        const res = await mentorshipApi.allRequests();
        setMentors(res.mentors || res.requests || res.data || []);
      } else if (user.usertype === 'alumni') {
        const [st, m] = await Promise.all([
          mentorshipApi.myMentorStatus(user.roll_no),
          mentorshipApi.mentees(user.roll_no),
        ]);
        setMyMentorStatus(st);
        setMentees(m.mentees || m.requests || []);
      } else {
        const [av, reqs] = await Promise.all([
          mentorshipApi.availableMentors(),
          mentorshipApi.myRequests(user.roll_no),
        ]);
        setMentors(av.mentors || av.data || []);
        setMyRequests(reqs.requests || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdminAction = async (roll_no, status) => {
    const res = await mentorshipApi.updateMentorStatus(roll_no, status);
    if (res.status) {
      notify(`Mentor request ${status}`, 'success');
      load();
    } else {
      notify(res.message || 'Update failed', 'error');
    }
  };

  const handleMenteeAction = async (menteeId, status) => {
    const res = await mentorshipApi.updateMenteeStatus(String(menteeId), status);
    if (res.status) {
      notify(`Mentee request ${status}`, 'success');
      load();
    } else {
      notify(res.message || 'Update failed', 'error');
    }
  };

  const handleApplyMentor = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await mentorshipApi.applyAsMentor({ roll_no: user.roll_no, ...applyForm });
      if (res.status) {
        notify('Mentorship application submitted!', 'success');
        await load();
      } else {
        notify(res.message || 'Submission failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRequestMentorship = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await mentorshipApi.requestMentorship({
        student_roll_no: user.roll_no,
        mentor_roll_no: reqModal.roll_no,
        topic: reqModal.topic,
      });
      if (res.status) {
        notify('Mentorship request sent!', 'success');
        setReqModal(null);
        await load();
      } else {
        notify(res.message || 'Request failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading mentorship details..." />;
  }

  if (user.usertype === 'admin') {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Field</th>
              <th>Hours</th>
              <th>Style</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mentors.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No mentor applications found.</td></tr>
            ) : (
              mentors.map((m, i) => (
                <tr key={i}>
                  <td>{m.roll_no}</td>
                  <td>{m.name || '-'}</td>
                  <td>{m.mentorship_field}</td>
                  <td>{m.working_hours}</td>
                  <td>{m.mentorship_style}</td>
                  <td><span className={`badge ${statusBadge(m.status)}`}>{m.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-success btn-sm" onClick={() => handleAdminAction(m.roll_no, 'approved')}><Check size={14} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleAdminAction(m.roll_no, 'rejected')}><X size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (user.usertype === 'alumni') {
    return (
      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title"><UserCheck size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />Become a Mentor</h3>
            {myMentorStatus?.mentor_status && (
              <span className={`badge ${statusBadge(myMentorStatus.mentor_status)}`}>{myMentorStatus.mentor_status}</span>
            )}
          </div>
          <form onSubmit={handleApplyMentor}>
            <div className="form-group">
              <label>Mentorship Field</label>
              <input className="form-control" required placeholder="e.g. Backend Engineering, Career Guidance" value={applyForm.mentorship_field} onChange={(e) => setApplyForm({ ...applyForm, mentorship_field: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Availability</label>
              <input className="form-control" required value={applyForm.working_hours} onChange={(e) => setApplyForm({ ...applyForm, working_hours: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Style</label>
              <input className="form-control" required value={applyForm.mentorship_style} onChange={(e) => setApplyForm({ ...applyForm, mentorship_style: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
              {saving ? 'Submitting...' : 'Submit Mentor Application'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Student Mentee Requests</h3>
          </div>
          {mentees.length === 0 ? (
            <p className="card-body" style={{ color: 'var(--text-muted)' }}>No mentee requests yet.</p>
          ) : (
            mentees.map((m, i) => (
              <div key={i} style={{ paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{m.student_name || m.name || m.roll_no}</strong>
                  <span className={`badge ${statusBadge(m.status)}`}>{m.status}</span>
                </div>
                {m.topic && <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: '4px 0' }}>Topic: {m.topic}</p>}
                {m.status === 'pending' && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                    <button className="btn btn-success btn-sm" onClick={() => handleMenteeAction(m.id, 'approved')}>Approve</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleMenteeAction(m.id, 'rejected')}>Reject</button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 style={{ marginBottom: 14 }}>Available Mentors</h3>
      {mentors.length === 0 ? (
        <div className="empty-state" style={{ marginBottom: 24 }}>No approved mentors available yet.</div>
      ) : (
        <div className="card-grid" style={{ marginBottom: 28 }}>
          {mentors.map((m, i) => (
            <div className="card" key={i}>
              <div className="card-header">
                <h3 className="card-title">{m.name || `Mentor #${m.roll_no}`}</h3>
                <span className="badge badge-success">Approved</span>
              </div>
              <div className="card-meta">
                <span>Field: {m.mentorship_field}</span>
                <span>Hours: {m.working_hours}</span>
                <span>Style: {m.mentorship_style}</span>
              </div>
              <div className="card-actions">
                <button className="btn btn-primary btn-sm" onClick={() => setReqModal({ roll_no: m.roll_no, name: m.name, topic: '' })}>
                  Request Mentorship
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h3 style={{ marginBottom: 14 }}>My Mentorship Requests</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mentor</th>
              <th>Topic</th>
              <th>Status</th>
              <th>Requested At</th>
            </tr>
          </thead>
          <tbody>
            {myRequests.length === 0 ? (
              <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No requests sent yet.</td></tr>
            ) : (
              myRequests.map((r, i) => (
                <tr key={i}>
                  <td>{r.mentor_name || r.mentor_roll_no}</td>
                  <td>{r.topic || '-'}</td>
                  <td><span className={`badge ${statusBadge(r.status)}`}>{r.status}</span></td>
                  <td>{r.requested_at || r.created_at}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {reqModal && (
        <div className="modal-backdrop" onClick={() => setReqModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Request Mentorship</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setReqModal(null)}>Close</button>
            </div>
            <form onSubmit={handleRequestMentorship}>
              <div className="form-group">
                <label>Topic / What help do you need?</label>
                <textarea rows="3" className="form-control" required placeholder="e.g. Resume review, DSA preparation..." value={reqModal.topic} onChange={(e) => setReqModal({ ...reqModal, topic: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Sending...' : 'Send Request'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
