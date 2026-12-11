import React, { useEffect, useState } from 'react';
import { Briefcase, MapPin, DollarSign, Plus, Edit3, Trash2 } from 'lucide-react';
import { jobsApi } from '../api/client.js';
import { SkeletonGrid } from '../components/LoadingState.jsx';

export default function JobsPage({ user, notify }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [jobModal, setJobModal] = useState(null);
  const [applyModal, setApplyModal] = useState(null);
  const canPost = user.usertype === 'admin' || user.usertype === 'alumni';

  const load = async () => {
    setLoading(true);
    try {
      const res = await jobsApi.list();
      setJobs(res.jobs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { mode, data } = jobModal;
      const res = mode === 'add' ? await jobsApi.add(data) : await jobsApi.update(data);
      if (res.status) {
        notify(mode === 'add' ? 'Job posted!' : 'Job updated!', 'success');
        setJobModal(null);
        await load();
      } else {
        notify(res.message || 'Failed to save job', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const res = await jobsApi.remove(id);
    if (res.status) {
      notify('Job removed', 'success');
      load();
    } else {
      notify(res.message || 'Delete failed', 'error');
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await jobsApi.apply(applyModal);
      if (res.status) {
        notify('Application submitted!', 'success');
        setApplyModal(null);
      } else {
        notify(res.message || 'Application failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const filtered = jobs.filter((j) =>
    `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search jobs by title, company, location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {canPost && (
          <button
            className="btn btn-primary"
            onClick={() =>
              setJobModal({
                mode: 'add',
                data: { title: '', company: '', description: '', location: '', job_type: 'Full time', salary: '', last_date: '' },
              })
            }
          >
            <Plus size={16} /> Post Job
          </button>
        )}
      </div>

      {loading ? (
        <SkeletonGrid count={3} />
      ) : filtered.length === 0 ? (
        <div className="empty-state">No job postings found.</div>
      ) : (
        <div className="card-grid">
          {filtered.map((job) => (
            <div className="card" key={job.id}>
              <div className="card-header">
                <div>
                  <h3 className="card-title">{job.title}</h3>
                  <div style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--primary)' }}>{job.company}</div>
                </div>
                {job.job_type && <span className="badge badge-primary">{job.job_type}</span>}
              </div>
              <div className="card-meta">
                {job.location && <span><MapPin size={14} style={{ verticalAlign: 'middle' }} /> {job.location}</span>}
                {job.salary && <span><DollarSign size={14} style={{ verticalAlign: 'middle' }} /> {job.salary}</span>}
                {job.last_date && <span><Briefcase size={14} style={{ verticalAlign: 'middle' }} /> Apply by {job.last_date}</span>}
              </div>
              <p className="card-body">{job.description}</p>
              <div className="card-actions">
                {user.usertype !== 'admin' && (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() =>
                      setApplyModal({
                        roll_no: user.roll_no || '',
                        job_id: String(job.id),
                        full_name: user.name || '',
                        email: user.email || '',
                        phone: user.phone || '',
                        skills: '',
                        experience: 'Fresher',
                        current_company: '',
                        linkedin_profile: '',
                        cover_letter: '',
                        expected_salary: '',
                      })
                    }
                  >
                    Apply Now
                  </button>
                )}
                {user.usertype === 'admin' && (
                  <>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        setJobModal({
                          mode: 'edit',
                          data: {
                            id: String(job.id),
                            title: job.title || '',
                            company: job.company || '',
                            description: job.description || '',
                            location: job.location || '',
                            job_type: job.job_type || 'Full time',
                            salary: job.salary || '',
                            last_date: job.last_date || '',
                          },
                        })
                      }
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {jobModal && (
        <div className="modal-backdrop" onClick={() => setJobModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{jobModal.mode === 'add' ? 'Post Job' : 'Edit Job'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setJobModal(null)}>Close</button>
            </div>
            <form onSubmit={handleSaveJob}>
              <div className="form-group">
                <label>Job Title</label>
                <input className="form-control" required value={jobModal.data.title} onChange={(e) => setJobModal({ ...jobModal, data: { ...jobModal.data, title: e.target.value } })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Company</label>
                  <input className="form-control" required value={jobModal.data.company} onChange={(e) => setJobModal({ ...jobModal, data: { ...jobModal.data, company: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input className="form-control" value={jobModal.data.location} onChange={(e) => setJobModal({ ...jobModal, data: { ...jobModal.data, location: e.target.value } })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Job Type</label>
                  <input className="form-control" required value={jobModal.data.job_type} onChange={(e) => setJobModal({ ...jobModal, data: { ...jobModal.data, job_type: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Salary</label>
                  <input className="form-control" value={jobModal.data.salary} onChange={(e) => setJobModal({ ...jobModal, data: { ...jobModal.data, salary: e.target.value } })} />
                </div>
              </div>
              <div className="form-group">
                <label>Last Date</label>
                <input type="date" className="form-control" value={jobModal.data.last_date} onChange={(e) => setJobModal({ ...jobModal, data: { ...jobModal.data, last_date: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="3" className="form-control" value={jobModal.data.description} onChange={(e) => setJobModal({ ...jobModal, data: { ...jobModal.data, description: e.target.value } })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Saving...' : 'Save Job'}
              </button>
            </form>
          </div>
        </div>
      )}

      {applyModal && (
        <div className="modal-backdrop" onClick={() => setApplyModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Apply for Job</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setApplyModal(null)}>Close</button>
            </div>
            <form onSubmit={handleApply}>
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input className="form-control" required value={applyModal.full_name} onChange={(e) => setApplyModal({ ...applyModal, full_name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input className="form-control" required value={applyModal.phone} onChange={(e) => setApplyModal({ ...applyModal, phone: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Skills</label>
                <input className="form-control" required placeholder="e.g. React, Java, SQL" value={applyModal.skills} onChange={(e) => setApplyModal({ ...applyModal, skills: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Experience</label>
                  <input className="form-control" required value={applyModal.experience} onChange={(e) => setApplyModal({ ...applyModal, experience: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Expected Salary</label>
                  <input className="form-control" value={applyModal.expected_salary} onChange={(e) => setApplyModal({ ...applyModal, expected_salary: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Cover Letter</label>
                <textarea rows="3" className="form-control" value={applyModal.cover_letter} onChange={(e) => setApplyModal({ ...applyModal, cover_letter: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
