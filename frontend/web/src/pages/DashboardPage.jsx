import React, { useEffect, useState } from 'react';
import { Users, GraduationCap, Calendar, Briefcase, UserCheck, Loader2 } from 'lucide-react';
import { statsApi } from '../api/client.js';
import { LoadingState } from '../components/LoadingState.jsx';

export default function DashboardPage({ user, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    alumni: 0,
    students: 0,
    events: 0,
    jobs: 0,
    mentees: 0,
    referrals: 0,
  });
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      statsApi.alumniCount(),
      statsApi.studentCount(),
      statsApi.activeEventsCount(),
      statsApi.jobPostsCount(),
      statsApi.recentActivity(),
      user.usertype === 'alumni' ? statsApi.menteeCount(user.email) : Promise.resolve(null),
      user.usertype === 'alumni' ? statsApi.jobReferralsCount(user.email) : Promise.resolve(null),
    ])
      .then(([a, s, e, j, act, m, r]) => {
        if (!active) return;
        setStats({
          alumni: a.value?.count ?? a.value?.alumni_count ?? 0,
          students: s.value?.count ?? s.value?.student_count ?? 0,
          events: e.value?.count ?? e.value?.events_count ?? 0,
          jobs: j.value?.count ?? j.value?.jobs_count ?? 0,
          mentees: m.value?.count ?? 0,
          referrals: r.value?.count ?? 0,
        });
        if (Array.isArray(act.value)) {
          setActivity(act.value);
        } else if (Array.isArray(act.value?.activities)) {
          setActivity(act.value.activities);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user]);

  const statValue = (val) => (loading ? <Loader2 size={20} className="spin" /> : val);

  return (
    <div>
      <div className="hero-banner">
        <div>
          <h3>Welcome back, {user.name}</h3>
          <p>Alumni Management Web Portal — stay connected across events, jobs, mentorship, and communities.</p>
        </div>
        <span className="badge badge-primary" style={{ fontSize: '0.82rem', padding: '6px 14px' }}>
          {user.usertype} workspace
        </span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Alumni</div>
            <div className="stat-value">{statValue(stats.alumni)}</div>
          </div>
          <div className="stat-icon"><GraduationCap size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Students</div>
            <div className="stat-value">{statValue(stats.students)}</div>
          </div>
          <div className="stat-icon"><Users size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Active Events</div>
            <div className="stat-value">{statValue(stats.events)}</div>
          </div>
          <div className="stat-icon"><Calendar size={24} /></div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Job Postings</div>
            <div className="stat-value">{statValue(stats.jobs)}</div>
          </div>
          <div className="stat-icon"><Briefcase size={24} /></div>
        </div>
        {user.usertype === 'alumni' && (
          <div className="stat-card">
            <div>
              <div className="stat-label">My Mentees</div>
              <div className="stat-value">{statValue(stats.mentees)}</div>
            </div>
            <div className="stat-icon"><UserCheck size={24} /></div>
          </div>
        )}
      </div>

      <div className="card-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Quick Navigation</h3>
            <span className="badge badge-primary">{user.usertype}</span>
          </div>
          <p className="card-body">
            Access your {user.usertype} tools directly from the web portal.
          </p>
          <div className="card-actions">
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate('events')}>Browse Events</button>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('jobs')}>Explore Jobs</button>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('mentorship')}>Mentorship</button>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('communities')}>Communities</button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Activity</h3>
          </div>
          {loading ? (
            <LoadingState message="Loading recent activity..." />
          ) : activity.length === 0 ? (
            <p className="card-body" style={{ color: 'var(--text-muted)' }}>No recent activity items yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activity.slice(0, 6).map((item, i) => (
                <div key={i} style={{ fontSize: '0.88rem', paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 500 }}>{item.title || item.description || item.message || item.activity}</div>
                  {(item.created_at || item.date) && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.created_at || item.date}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
