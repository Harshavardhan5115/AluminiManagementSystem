import React, { useEffect, useState } from 'react';
import { Wallet, Plus, Trash2, Edit3 } from 'lucide-react';
import { fundsApi } from '../api/client.js';
import { SkeletonGrid } from '../components/LoadingState.jsx';

export default function FundsPage({ user, notify }) {
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(null);
  const isAdmin = user.usertype === 'admin';

  const load = async () => {
    setLoading(true);
    try {
      const res = await fundsApi.list();
      setFunds(res.funds || []);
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
      const res = mode === 'add' ? await fundsApi.add(data) : await fundsApi.update(data);
      if (res.status) {
        notify(mode === 'add' ? 'Campaign created!' : 'Campaign updated!', 'success');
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
    const res = await fundsApi.remove(id);
    if (res.status) {
      notify('Campaign deleted', 'success');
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
            onClick={() => setModal({ mode: 'add', data: { fund_title: '', description: '', target_amount: '', last_date: '' } })}
          >
            <Plus size={16} /> Create Campaign
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={3} />
      ) : funds.length === 0 ? (
        <div className="empty-state">No fund campaigns found.</div>
      ) : (
        <div className="card-grid">
          {funds.map((f) => {
            const target = Number(f.target_amount) || 0;
            const collected = Number(f.collected_amount) || 0;
            const pct = target > 0 ? Math.min(100, Math.round((collected / target) * 100)) : 0;
            return (
              <div className="card" key={f.id}>
                <div className="card-header">
                  <h3 className="card-title"><Wallet size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />{f.fund_title}</h3>
                  <span className="badge badge-primary">{pct}%</span>
                </div>
                <p className="card-body">{f.description}</p>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="card-meta">
                  <span>Raised: ₹{collected.toLocaleString()}</span>
                  <span>Goal: ₹{target.toLocaleString()}</span>
                  {f.last_date && <span>Ends: {f.last_date}</span>}
                </div>
                {isAdmin && (
                  <div className="card-actions">
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        setModal({
                          mode: 'edit',
                          data: {
                            id: String(f.id),
                            fund_title: f.fund_title,
                            description: f.description || '',
                            target_amount: f.target_amount || 0,
                            collected_amount: f.collected_amount || 0,
                            last_date: f.last_date || '',
                          },
                        })
                      }
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f.id)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{modal.mode === 'add' ? 'Create Campaign' : 'Edit Campaign'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setModal(null)}>Close</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Campaign Title</label>
                <input className="form-control" required value={modal.data.fund_title} onChange={(e) => setModal({ ...modal, data: { ...modal.data, fund_title: e.target.value } })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Target Amount</label>
                  <input type="number" className="form-control" required value={modal.data.target_amount} onChange={(e) => setModal({ ...modal, data: { ...modal.data, target_amount: e.target.value } })} />
                </div>
                {modal.mode === 'edit' && (
                  <div className="form-group">
                    <label>Collected Amount</label>
                    <input type="number" className="form-control" value={modal.data.collected_amount} onChange={(e) => setModal({ ...modal, data: { ...modal.data, collected_amount: e.target.value } })} />
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Last Date</label>
                <input type="date" className="form-control" value={modal.data.last_date} onChange={(e) => setModal({ ...modal, data: { ...modal.data, last_date: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="3" className="form-control" value={modal.data.description} onChange={(e) => setModal({ ...modal, data: { ...modal.data, description: e.target.value } })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Saving...' : 'Save Campaign'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
