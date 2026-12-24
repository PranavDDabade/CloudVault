import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, Trash2, FileText, Star, Share2,
  FolderOpen, Download, Eye, RefreshCw, TrendingUp,
  Upload, Clock, Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatBytes, formatDate, formatCount } from '../utils/formatters';
import { StoragePieChart, UploadTrendChart, StorageTypeBar, TopFilesBarChart } from '../components/dashboard/StorageChart';
import StatsCard from '../components/dashboard/StatsCard';
import PageHeader from '../components/ui/PageHeader';
import { SkeletonCard } from '../components/ui/index.jsx';
import api from '../services/api';
import toast from 'react-hot-toast';

// ── Activity icon + color map ─────────────────────────────────────────────────
const ACTION_META = {
  upload:          { icon: Upload,    color: '#34D399', label: 'Uploaded' },
  download:        { icon: Download,  color: '#06B6D4', label: 'Downloaded' },
  delete:          { icon: Trash2,    color: '#EF4444', label: 'Moved to Trash' },
  restore:         { icon: RefreshCw, color: '#F59E0B', label: 'Restored' },
  permanent_delete:{ icon: Trash2,    color: '#DC2626', label: 'Deleted Forever' },
  rename:          { icon: FileText,  color: '#8B5CF6', label: 'Renamed' },
  move:            { icon: FolderOpen,color: '#2563EB', label: 'Moved' },
  copy:            { icon: FileText,  color: '#06B6D4', label: 'Duplicated' },
  share:           { icon: Share2,    color: '#3B82F6', label: 'Shared' },
  favorite:        { icon: Star,      color: '#F59E0B', label: 'Starred' },
  create_folder:   { icon: FolderOpen,color: '#34D399', label: 'Folder Created' },
  login:           { icon: Activity,  color: '#94A3B8', label: 'Logged In' },
};

const SectionHeader = ({ icon: Icon, title }) => (
  <div className="tile-head" style={{ justifyContent: 'flex-start' }}>
    <Icon size={19} strokeWidth={1.9} style={{ flexShrink: 0 }} />
    <h2>{title}</h2>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const StorageAnalytics = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data } = await api.get('/files/stats');
      setStats(data.stats);
    } catch {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadStats(); }, []);

  const totalLimit   = user?.storageLimit || 0;
  const totalUsed    = user?.storageUsed  || 0;
  const freeSpace    = Math.max(totalLimit - totalUsed, 0);
  const storagePercent = totalLimit > 0 ? Math.min((totalUsed / totalLimit) * 100, 100) : 0;

  const maxTypeSize = stats?.fileTypes?.length ? Math.max(...stats.fileTypes.map(t => t.totalSize)) : 1;

  return (
    <div>
      <PageHeader icon={BarChart3} tone="sky" title="Storage Analytics" subtitle="See what fills your vault and what gets used">
        <button className="btn btn-secondary" onClick={() => loadStats(true)} disabled={refreshing}>
          <RefreshCw size={16} style={{ animation: refreshing ? 'spinSlow 1s linear infinite' : 'none' }} />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </PageHeader>

      {loading ? (
        <div className="file-grid">
          {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <>
          <div className="bento">
            {/* Quota */}
            <section className="card tone tone-sky s-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '20px' }}>Storage quota</h2>
                  <p style={{ fontSize: '14px' }}>{formatBytes(totalUsed)} used of {formatBytes(totalLimit)}</p>
                </div>
                <p style={{ fontFamily: 'var(--font-head)', fontSize: '34px', fontWeight: 600, lineHeight: 1 }}>{Math.round(storagePercent)}%</p>
              </div>
              <div className="storage-bar" style={{ height: '14px' }}>
                <motion.div
                  className={`storage-bar-fill ${storagePercent > 80 ? 'warning' : ''}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${storagePercent}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', fontSize: '14px' }}>
                <span>{formatBytes(freeSpace)} free</span>
                {storagePercent > 80 && <strong>Running low on space</strong>}
                <span style={{ textTransform: 'capitalize' }}>{user?.plan || 'free'} plan</span>
              </div>
            </section>

            <section className="s-6 stat-grid" aria-label="Totals">
              <StatsCard title="Files" value={stats?.totalFiles ?? 0} subtitle={`${stats?.folderCount ?? 0} folder${stats?.folderCount !== 1 ? 's' : ''}`} icon={FileText} tone="lilac" index={0} />
              <StatsCard title="Downloads" value={formatCount(stats?.totalDownloads ?? 0)} subtitle={`${formatCount(stats?.totalViews ?? 0)} views`} icon={Download} tone="mint" index={1} />
              <StatsCard title="Favorites" value={stats?.favoritesCount ?? 0} icon={Star} tone="butter" index={2} />
              <StatsCard title="In trash" value={stats?.trashCount ?? 0} icon={Trash2} index={3} />
            </section>

            {/* Upload Trend Chart */}
            <motion.div className="card s-7"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>
              <SectionHeader icon={TrendingUp} title="Uploads in the last 30 days" />
              <UploadTrendChart data={stats?.uploadTrend || []} />
            </motion.div>

            {/* Donut chart */}
            <motion.div className="card s-5"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <SectionHeader icon={BarChart3} title="Storage by type" />
              <StoragePieChart data={stats?.fileTypes || []} />
            </motion.div>
            <motion.div className="card"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34 }}>
            <SectionHeader icon={FileText} title="Size and count by type" />
            {stats?.fileTypes?.length > 0 ? (
              stats.fileTypes.map(t => (
                <StorageTypeBar
                  key={t._id || 'other'}
                  type={t._id || 'other'}
                  totalSize={t.totalSize}
                  count={t.count}
                  maxSize={maxTypeSize}
                />
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', padding: '32px' }}>
                No file data yet. Upload files to see the breakdown.
              </p>
            )}
          </motion.div>

            <motion.div className="card s-6"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}>
              <SectionHeader icon={Download} title="Most downloaded" />
              <TopFilesBarChart
                data={stats?.topDownloaded || []}
                dataKey="downloadCount"
                label="downloads"
                color="#8B5CF6"
              />
              {(!stats?.topDownloaded?.length) && (
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '8px' }}>
                  Download files to see them ranked here.
                </p>
              )}
            </motion.div>

            <motion.div className="card s-6"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }}>
              <SectionHeader icon={Eye} title="Most viewed" />
              <TopFilesBarChart
                data={stats?.topViewed || []}
                dataKey="viewCount"
                label="views"
                color="#0D9488"
              />
              {(!stats?.topViewed?.length) && (
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '8px' }}>
                  Preview files to see them ranked here.
                </p>
              )}
            </motion.div>
          <motion.div className="card"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.46 }}>
            <SectionHeader icon={Clock} title="Recent activity" />

            {stats?.recentActivity?.length > 0 ? (
              <div style={{ position: 'relative', paddingLeft: '24px' }}>
                {/* Vertical timeline line */}
                <div style={{ position: 'absolute', left: '8px', top: '6px', bottom: '6px', width: '2px', background: 'var(--border)', borderRadius: '2px' }} />

                {stats.recentActivity.map((log, i) => {
                  const meta = ACTION_META[log.action] || { icon: Activity, color: '#94A3B8', label: log.action };
                  const Icon = meta.icon;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.46 + i * 0.04 }}
                      style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', marginBottom: '20px', position: 'relative' }}
                    >
                      {/* Dot on timeline */}
                      <div style={{
                        position: 'absolute', left: '-20px', top: '4px',
                        width: '12px', height: '12px', borderRadius: '50%',
                        background: meta.color, border: '2px solid var(--surface)',
                        flexShrink: 0, zIndex: 1,
                      }} />

                      {/* Icon badge */}
                      <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${meta.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={14} style={{ color: meta.color }} />
                      </div>

                      {/* Content */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', marginBottom: '2px' }}>
                          {meta.label}
                          {log.resourceName && (
                            <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}> — {log.resourceName}</span>
                          )}
                        </p>
                        {log.description && (
                          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '2px' }}>{log.description}</p>
                        )}
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{formatDate(log.createdAt)}</p>
                      </div>

                      {/* Resource type badge */}
                      {log.resourceType && (
                        <span className="badge badge-primary" style={{ flexShrink: 0, textTransform: 'capitalize' }}>
                          {log.resourceType}
                        </span>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '14px' }}>
                <Activity size={32} style={{ marginBottom: '12px', opacity: 0.4 }} />
                <p>No recent activity recorded yet.</p>
              </div>
            )}
          </motion.div>
          </div>
        </>
      )}
    </div>
  );
};


export default StorageAnalytics;

