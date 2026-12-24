import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart2, CheckCircle, Files, HardDrive, Search, Share2, Shield, Upload, UserPlus, Users, XCircle } from 'lucide-react';
import StatsCard from '../components/dashboard/StatsCard';
import PageHeader from '../components/ui/PageHeader';
import Segmented from '../components/ui/Segmented';
import api from '../services/api';
import { Avatar, SkeletonRow } from '../components/ui/index.jsx';
import { formatBytes } from '../utils/formatters';
import toast from 'react-hot-toast';

const Admin = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/users?limit=20'),
        ]);
        setStats(statsRes.data.stats);
        setUsers(usersRes.data.users || []);
      } catch {
        toast.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const toggleUserStatus = async (userId, isActive) => {
    try {
      await api.put(`/admin/users/${userId}`, { isActive: !isActive });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: !isActive } : u));
      toast.success(`User ${isActive ? 'deactivated' : 'activated'} successfully`);
    } catch {
      toast.error('Action failed');
    }
  };

  const TABS = [
    { id: 'overview', label: 'Platform Overview', icon: BarChart2 },
    { id: 'users', label: 'Manage Users', icon: Users },
  ];

  return (
    <div>
      <PageHeader icon={Shield} tone="rose" title="Admin Panel" subtitle="Platform totals and user accounts">
        <Segmented label="Admin section" value={tab} onChange={setTab} options={TABS} />
      </PageHeader>

      <AnimatePresence mode="wait">
        {/* Overview */}
        {tab === 'overview' && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="bento">
              <section className="card tone tone-sky s-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h2 style={{ fontSize: '20px' }}>Storage used by everyone</h2>
                  <HardDrive size={26} strokeWidth={1.75} />
                </div>
                <div>
                  <p style={{ fontFamily: 'var(--font-head)', fontSize: '48px', fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                    {formatBytes(stats?.storage?.totalUsed || 0)}
                  </p>
                  <p style={{ fontSize: '14px' }}>across {stats?.totalFiles || 0} files</p>
                </div>
              </section>
              <section className="s-6 stat-grid" aria-label="Users">
                <StatsCard title="Total users" value={stats?.totalUsers || 0} icon={Users} tone="lilac" index={0} />
                <StatsCard title="Active users" value={stats?.activeUsers || 0} icon={CheckCircle} tone="mint" index={1} />
                <StatsCard title="New this month" value={stats?.newUsersThisMonth || 0} icon={UserPlus} tone="butter" index={2} />
                <StatsCard title="Total shares" value={stats?.totalShares || 0} icon={Share2} index={3} />
              </section>
              <div className="s-6"><StatsCard title="Total files" value={stats?.totalFiles || 0} icon={Files} index={4} /></div>
              <div className="s-6"><StatsCard title="Files added this week" value={stats?.filesThisWeek || 0} icon={Upload} index={5} /></div>
            </div>
          </motion.div>
        )}

        {/* Users table */}
        {tab === 'users' && (
          <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div style={{ position: 'relative', marginBottom: 'var(--gap-lg)', maxWidth: '400px' }}>
              <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input" style={{ paddingLeft: '48px', height: '46px', background: 'var(--surface)' }} placeholder="Search users by name or email..." value={search}
                onChange={(e) => setSearch(e.target.value)} />
            </div>

            <div className="card scroll-x" style={{ padding: 0 }}>
              <div style={{ minWidth: '760px' }}>
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr 120px 100px 120px', gap: '16px',
                padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)',
                background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)'
              }}>
                <div>User</div><div>Email</div><div>Storage</div><div>Role</div><div>Status</div>
              </div>
              {loading ? [...Array(5)].map((_, i) => <SkeletonRow key={i} />) : (
                users.filter(u => !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
                  .map((u, idx) => (
                    <motion.div key={u._id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                      style={{
                        display: 'grid', gridTemplateColumns: '1fr 1fr 120px 100px 120px', gap: '16px',
                        padding: '16px 24px', borderBottom: '1px solid var(--border)', alignItems: 'center',
                      }}
                      className="table-row"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Avatar src={u.avatar} name={u.name} size={32} />
                        <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{u.name}</span>
                      </div>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</span>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{formatBytes(u.storageUsed || 0)}</span>
                      <span className={`badge badge-${u.role === 'admin' ? 'danger' : 'primary'}`} style={{ width: 'fit-content' }}>{u.role}</span>
                      <button type="button" onClick={() => toggleUserStatus(u._id, u.isActive)}
                        className={`badge badge-${u.isActive ? 'success' : 'danger'}`}
                        title={u.isActive ? 'Click to disable this user' : 'Click to enable this user'}
                        style={{ border: 'none', cursor: 'pointer', width: 'fit-content', height: '32px' }}>
                        {u.isActive ? <CheckCircle size={13} /> : <XCircle size={13} />}
                        {u.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </motion.div>
                  ))
              )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
