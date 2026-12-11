import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Plus, Trash2, Edit3, CheckCircle } from 'lucide-react';
import { eventsApi } from '../api/client.js';
import { SkeletonGrid } from '../components/LoadingState.jsx';

export default function EventsPage({ user, notify }) {
  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [tab, setTab] = useState('all');
  const [modal, setModal] = useState(null);
  const isAdmin = user.usertype === 'admin';

  const load = async () => {
    setLoading(true);
    try {
      const res = await eventsApi.list();
      setEvents(res.events || []);
      if (user.roll_no) {
        const mine = await eventsApi.myEvents(user.roll_no);
        const list = mine.events || mine.my_events || [];
        setMyIds(new Set(list.map((e) => String(e.id || e.event_id))));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRegister = async (eventId) => {
    setBusyId(eventId);
    try {
      const res = await eventsApi.register(user.roll_no, eventId);
      if (res.status) {
        notify('Registered for event!', 'success');
        await load();
      } else {
        notify(res.message || 'Could not register', 'error');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      const res = await eventsApi.remove(id);
      if (res.status) {
        notify('Event deleted', 'success');
        await load();
      } else {
        notify(res.message || 'Delete failed', 'error');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { mode, data } = modal;
      const res = mode === 'add' ? await eventsApi.add(data) : await eventsApi.update(data);
      if (res.status) {
        notify(mode === 'add' ? 'Event created!' : 'Event updated!', 'success');
        setModal(null);
        await load();
      } else {
        notify(res.message || 'Save failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const visibleEvents = tab === 'mine' ? events.filter((ev) => myIds.has(String(ev.id))) : events;

  return (
    <div>
      <div className="toolbar">
        <div className="tabs" style={{ marginBottom: 0 }}>
          <button className={`tab-btn ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>All Events</button>
          {!isAdmin && (
            <button className={`tab-btn ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>My Events</button>
          )}
        </div>
        {isAdmin && (
          <button
            className="btn btn-primary"
            onClick={() => setModal({ mode: 'add', data: { title: '', description: '', event_date: '', event_time: '', venue: '' } })}
          >
            <Plus size={16} /> Create Event
          </button>
        )}
      </div>

      {loading ? (
        <SkeletonGrid count={3} />
      ) : visibleEvents.length === 0 ? (
        <div className="empty-state">No events found.</div>
      ) : (
        <div className="card-grid">
          {visibleEvents.map((ev) => {
            const registered = myIds.has(String(ev.id));
            return (
              <div className="card" key={ev.id}>
                <div className="card-header">
                  <h3 className="card-title">{ev.title}</h3>
                  {registered && <span className="badge badge-success"><CheckCircle size={12} style={{ marginRight: 4 }} /> Registered</span>}
                </div>
                <div className="card-meta">
                  <span><Calendar size={14} style={{ verticalAlign: 'middle' }} /> {ev.event_date}</span>
                  <span><Clock size={14} style={{ verticalAlign: 'middle' }} /> {ev.event_time}</span>
                  <span><MapPin size={14} style={{ verticalAlign: 'middle' }} /> {ev.venue}</span>
                </div>
                <p className="card-body">{ev.description}</p>
                <div className="card-actions">
                  {!isAdmin && !registered && (
                    <button className="btn btn-primary btn-sm" disabled={busyId === ev.id} onClick={() => handleRegister(ev.id)}>
                      {busyId === ev.id ? 'Registering...' : 'Register'}
                    </button>
                  )}
                  {isAdmin && (
                    <>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          setModal({
                            mode: 'edit',
                            data: {
                              id: ev.id,
                              title: ev.title,
                              description: ev.description,
                              event_date: ev.event_date,
                              event_time: ev.event_time,
                              venue: ev.venue,
                            },
                          })
                        }
                      >
                        <Edit3 size={14} /> Edit
                      </button>
                      <button className="btn btn-danger btn-sm" disabled={busyId === ev.id} onClick={() => handleDelete(ev.id)}>
                        <Trash2 size={14} /> {busyId === ev.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{modal.mode === 'add' ? 'Create Event' : 'Edit Event'}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setModal(null)}>Close</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Title</label>
                <input className="form-control" required value={modal.data.title} onChange={(e) => setModal({ ...modal, data: { ...modal.data, title: e.target.value } })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" className="form-control" required value={modal.data.event_date} onChange={(e) => setModal({ ...modal, data: { ...modal.data, event_date: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Time</label>
                  <input type="time" className="form-control" required value={modal.data.event_time} onChange={(e) => setModal({ ...modal, data: { ...modal.data, event_time: e.target.value } })} />
                </div>
              </div>
              <div className="form-group">
                <label>Venue</label>
                <input className="form-control" required value={modal.data.venue} onChange={(e) => setModal({ ...modal, data: { ...modal.data, venue: e.target.value } })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="3" className="form-control" required value={modal.data.description} onChange={(e) => setModal({ ...modal, data: { ...modal.data, description: e.target.value } })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Saving...' : 'Save Event'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
