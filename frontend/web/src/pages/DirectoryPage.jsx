import React, { useEffect, useState } from 'react';
import { Building2, MapPin, GraduationCap } from 'lucide-react';
import { directoryApi } from '../api/client.js';
import { LoadingState, SkeletonGrid } from '../components/LoadingState.jsx';

export default function DirectoryPage({ user }) {
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('directory');
  const [search, setSearch] = useState('');
  const [directory, setDirectory] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    setLoading(true);
    const jobs = [directoryApi.alumniDirectory().then((r) => setDirectory(r.alumni || r.directory || []))];
    if (user.usertype === 'admin') {
      jobs.push(directoryApi.allAlumni().then((r) => setAlumni(r.alumni || [])));
      jobs.push(directoryApi.allStudents().then((r) => setStudents(r.students || [])));
    }
    Promise.allSettled(jobs).finally(() => setLoading(false));
  }, [user.usertype]);

  const filterList = (list) =>
    list.filter((item) =>
      `${item.name || ''} ${item.roll_no || ''} ${item.department || ''} ${item.company || ''} ${item.location || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return (
    <div>
      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search by name, roll no, department, company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {user.usertype === 'admin' && (
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button className={`tab-btn ${tab === 'directory' ? 'active' : ''}`} onClick={() => setTab('directory')}>Directory</button>
            <button className={`tab-btn ${tab === 'alumni' ? 'active' : ''}`} onClick={() => setTab('alumni')}>All Alumni</button>
            <button className={`tab-btn ${tab === 'students' ? 'active' : ''}`} onClick={() => setTab('students')}>All Students</button>
          </div>
        )}
      </div>

      {loading ? (
        tab === 'directory' ? <SkeletonGrid count={3} /> : <LoadingState message="Loading directory..." />
      ) : (
        <>
          {tab === 'directory' && (
            filterList(directory).length === 0 ? (
              <div className="empty-state">No matching alumni found.</div>
            ) : (
              <div className="card-grid">
                {filterList(directory).map((a, i) => (
                  <div className="card" key={i}>
                    <div className="card-header">
                      <div>
                        <h3 className="card-title">{a.name}</h3>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Roll: {a.roll_no}</div>
                      </div>
                      {a.batch_year && <span className="badge badge-primary">Batch {a.batch_year}</span>}
                    </div>
                    <div className="card-meta">
                      {a.department && <span><GraduationCap size={14} style={{ verticalAlign: 'middle' }} /> {a.department}</span>}
                      {a.company && <span><Building2 size={14} style={{ verticalAlign: 'middle' }} /> {a.company}</span>}
                      {a.location && <span><MapPin size={14} style={{ verticalAlign: 'middle' }} /> {a.location}</span>}
                    </div>
                    {a.interests && <p className="card-body">{a.interests}</p>}
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'alumni' && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Roll No</th><th>Name</th><th>Email</th><th>Department</th><th>Grad Year</th></tr>
                </thead>
                <tbody>
                  {filterList(alumni).map((a, i) => (
                    <tr key={i}>
                      <td>{a.roll_no}</td><td>{a.name || '-'}</td><td>{a.email || '-'}</td><td>{a.department || '-'}</td><td>{a.graduation_year || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'students' && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Roll No</th><th>Name</th><th>Email</th><th>Department</th><th>Year</th></tr>
                </thead>
                <tbody>
                  {filterList(students).map((s, i) => (
                    <tr key={i}>
                      <td>{s.roll_no}</td><td>{s.name || '-'}</td><td>{s.email || '-'}</td><td>{s.department || '-'}</td><td>{s.graduation_year || s.year || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
