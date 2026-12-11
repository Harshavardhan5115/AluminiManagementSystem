import React, { useEffect, useState } from 'react';
import { Megaphone, Plus, Edit3, Trash2 } from 'lucide-react';
import { announcementsApi } from '../api/client.js';
import { SkeletonGrid } from '../components/LoadingState.jsx';

export default function AnnouncementsPage({ user, notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(null);
  const isAdmin = user.usertype === 'admin';

  const load = async () => {
    setLoading(true);
    try {
      const targetParam = isAdmin ? '' : user.usertype === 'student' ? 'students' : user.usertype;
      const res = await announcementsApi.list(targetParam);
      setItems(res.announcements || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { mode, data } = modal;
      const res = mode === 'add' ? await announcementsApi.add(data) : await announcementsApi.update(data);
      if (res.status) {
        notify(mode === 'add' ? 'Announcement posted!' : 'Announcement updated!', 'success');
        setModal(null);
        await load();
      } else {
        notify(res.message || 'Save failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const res = await announcementsApi.remove(id);
    if (res.status) {
      notify('Announcement deleted', 'success');
      load();
    } else {
      notify(res.message || 'Delete failed', 'error');
    }
  };

  return (
    <div>
      {isAdmin && (
        <div className="toolbar" style={{ justifyContent: 'flex-end' }}>
          <button
            className="btn btn-primary"
            onClick={() => setModal({ mode: 'add', data: { title: '', message: '', target: 'both' } })}
          >
            <Plus size={16} /> New Announcement
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={3} />
      ) : items.length === 0 ? (
        <div className="empty-state">No announcements available.</div>
      ) : (
        <div className="card-grid">
          {items.map((a) => (
            <div className="card" key={a.id}>
              <div className="card-header">
                <h3 className="card-title"><Megaphone size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />{a.title}</h3>
                <span className="badge badge-primary">{a.target}</span>
              </div>
              <p className="card-body">{a.message}</p>
              <div className="card-meta"><span>{a.created_at}</span></div>
              {isAdmin && (
                <div className="card-actions">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setModal({ mode: 'edit', data: { id: String(a.id), title: a.title, message: a.message, target: a.target } })}
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{modal.mode === 'add' ? 'New Announcement' : 'Edit Announcement'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setModal(null)}>Close</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Title</label>
                <input className="form-control" required value={modal.data.title} onChange={(e) => setModal({ ...modal, data: { ...modal.data, title: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Audience</label>
                <select className="form-control" value={modal.data.target} onChange={(e) => setModal({ ...modal, data: { ...modal.data, target: e.target.value } })}>
                  <option value="both">Both (Students & Alumni)</option>
                  <option value="students">Students Only</option>
                  <option value="alumni">Alumni Only</option>
                </select>
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea rows="4" className="form-control" required value={modal.data.message} onChange={(e) => setModal({ ...modal, data: { ...modal.data, message: e.target.value } })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Publishing...' : 'Publish'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
