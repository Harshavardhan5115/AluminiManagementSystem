import React, { useEffect, useState } from 'react';
import { MessageSquare, Heart, Plus, Users } from 'lucide-react';
import { communitiesApi } from '../api/client.js';
import { LoadingState, SkeletonGrid } from '../components/LoadingState.jsx';

export default function CommunitiesPage({ user, notify }) {
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [communities, setCommunities] = useState([]);
  const [selected, setSelected] = useState(null);
  const [posts, setPosts] = useState([]);
  const [postText, setPostText] = useState('');
  const [createModal, setCreateModal] = useState(null);

  const loadCommunities = async () => {
    setLoading(true);
    try {
      const res = await communitiesApi.list();
      setCommunities(res.communities || []);
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async (community) => {
    setSelected(community);
    setPostsLoading(true);
    try {
      const res = await communitiesApi.posts(community.id, user.roll_no || '');
      setPosts(res.posts || []);
    } finally {
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, []);

  const handleJoin = async (communityId) => {
    const res = await communitiesApi.join(user.roll_no, communityId);
    if (res.status) {
      notify('Joined community!', 'success');
    } else {
      notify(res.message || 'Already a member or failed', 'error');
    }
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await communitiesApi.create({ roll_no: user.roll_no || '', ...createModal });
      if (res.status) {
        notify('Community created!', 'success');
        setCreateModal(null);
        await loadCommunities();
      } else {
        notify(res.message || 'Create failed', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postText.trim() || !selected) return;
    setSaving(true);
    try {
      const res = await communitiesApi.createPost(selected.id, user.roll_no || '', postText.trim());
      if (res.status) {
        setPostText('');
        await loadPosts(selected);
      } else {
        notify(res.message || 'Failed to post', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLike = async (postId) => {
    const res = await communitiesApi.likePost(postId, user.roll_no || '');
    if (res.status && selected) {
      loadPosts(selected);
    }
  };

  return (
    <div>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>{selected ? `Posts in ${selected.name}` : 'All Communities'}</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {selected && (
            <button className="btn btn-outline" onClick={() => setSelected(null)}>Back to Communities</button>
          )}
          <button className="btn btn-primary" onClick={() => setCreateModal({ name: '', description: '' })}>
            <Plus size={16} /> New Community
          </button>
        </div>
      </div>

      {!selected ? (
        loading ? (
          <SkeletonGrid count={3} />
        ) : communities.length === 0 ? (
          <div className="empty-state">No communities created yet.</div>
        ) : (
          <div className="card-grid">
            {communities.map((c) => (
              <div className="card" key={c.id}>
                <div className="card-header">
                  <h3 className="card-title"><Users size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />{c.name}</h3>
                </div>
                <p className="card-body">{c.description}</p>
                <div className="card-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => loadPosts(c)}>
                    <MessageSquare size={14} /> Open Feed
                  </button>
                  {user.roll_no && (
                    <button className="btn btn-outline btn-sm" onClick={() => handleJoin(c.id)}>Join</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div>
          <form onSubmit={handleCreatePost} className="card" style={{ marginBottom: 20 }}>
            <div className="form-group" style={{ marginBottom: 10 }}>
              <textarea
                rows="3"
                className="form-control"
                placeholder="Share an update with this community..."
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Publishing...' : 'Publish Post'}
              </button>
            </div>
          </form>

          {postsLoading ? (
            <LoadingState message="Loading community posts..." />
          ) : posts.length === 0 ? (
            <div className="empty-state">No posts yet. Be the first to post!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {posts.map((p) => (
                <div className="card" key={p.id}>
                  <div className="card-header">
                    <strong>{p.author_name || p.name || `Roll: ${p.roll_no}`}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.created_at}</span>
                  </div>
                  <p className="card-body">{p.content}</p>
                  <div className="card-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => handleLike(p.id)}>
                      <Heart size={14} /> {p.likes_count ?? 0} Likes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {createModal && (
        <div className="modal-backdrop" onClick={() => setCreateModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create Community</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setCreateModal(null)}>Close</button>
            </div>
            <form onSubmit={handleCreateCommunity}>
              <div className="form-group">
                <label>Community Name</label>
                <input className="form-control" required value={createModal.name} onChange={(e) => setCreateModal({ ...createModal, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="3" className="form-control" required value={createModal.description} onChange={(e) => setCreateModal({ ...createModal, description: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
                {saving ? 'Creating...' : 'Create'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
