import { useEffect, useState, useCallback, Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import {
  Files, HardDrive, Share2, Upload, FolderPlus, FolderOpen, Trash2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { fileService } from '../services/fileService';
import { folderService } from '../services/folderService';
import api from '../services/api';
import StatsCard from '../components/dashboard/StatsCard';
import { SkeletonCard, EmptyState } from '../components/ui/index.jsx';
import FileCard from '../components/files/FileCard';
import FolderCard from '../components/files/FolderCard';
const FilePreview = lazy(() => import('../components/files/FilePreview'));
const ShareModal = lazy(() => import('../components/sharing/ShareModal'));
import Modal from '../components/ui/Modal';
import { readCache, writeCache } from '../utils/pageCache';
import { formatBytes } from '../utils/formatters';
import toast from 'react-hot-toast';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { openUpload } = useOutletContext() || {};
  const [stats, setStats] = useState(() => readCache('dash-stats'));
  const [recentFiles, setRecentFiles] = useState(() => readCache('dash-files') || []);
  const [recentFolders, setRecentFolders] = useState(() => readCache('dash-folders') || []);
  const [filesLoading, setFilesLoading] = useState(true);
  const [foldersLoading, setFoldersLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  
  // Dashboard Rename Modal support
  const [renameItem, setRenameItem] = useState(null);
  const [newName, setNewName] = useState('');

  const load = async () => {
    // Each tile fills in as soon as its own data arrives
    const results = await Promise.allSettled([
      fileService.getRecentFiles().then(({ data }) => {
        setRecentFiles(data.files || []);
        setFilesLoading(false);
        writeCache('dash-files', data.files || []);
      }),
      folderService.getFolders({ limit: 4, sort: '-createdAt' }).then(({ data }) => {
        setRecentFolders(data.folders || []);
        setFoldersLoading(false);
        writeCache('dash-folders', data.folders || []);
      }),
      api.get('/users/storage-stats').then(({ data }) => {
        setStats(data.stats);
        writeCache('dash-stats', data.stats);
      }),
    ]);
    results.filter((r) => r.status === 'rejected').forEach((r) => console.error(r.reason));
    setFilesLoading(false);
    setFoldersLoading(false);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [user?._id, user?.storageUsed]);

  const handleRenameSubmit = async () => {
    if (!newName.trim() || !renameItem) return;
    try {
      if (renameItem.isFolder) {
        await folderService.updateFolder(renameItem._id, { name: newName });
        setRecentFolders(prev => prev.map(f => f._id === renameItem._id ? { ...f, name: newName } : f));
      } else {
        await fileService.updateFile(renameItem._id, { name: newName });
        setRecentFiles(prev => prev.map(f => f._id === renameItem._id ? { ...f, name: newName } : f));
      }
      setRenameItem(null);
      setNewName('');
      toast.success('Renamed successfully');
    } catch {
      toast.error('Rename failed');
    }
  };

  const storageUsed = user?.storageUsed || 0;
  const storagePercent = user?.storageLimit ? Math.round((storageUsed / user.storageLimit) * 100) : 0;

  const handleDeleteFolder = useCallback(async (id) => {
    await folderService.deleteFolder(id);
    setRecentFolders(prev => prev.filter(f => f._id !== id));
  }, []);

  const handleRenameFolder = useCallback((f) => {
    setRenameItem({ ...f, isFolder: true });
    setNewName(f.name);
  }, []);

  const handleToggleFavFolder = useCallback(async (id, isFavorite) => {
    await folderService.updateFolder(id, { isFavorite });
    setRecentFolders(prev => prev.map(f => f._id === id ? { ...f, isFavorite } : f));
  }, []);

  const handleOpenFolder = useCallback((id) => navigate('/dashboard/files'), [navigate]);

  const handleToggleFavFile = useCallback(async (id) => {
    const { data } = await fileService.toggleFavorite(id);
    setRecentFiles(prev => prev.map(f => f._id === id ? { ...f, isFavorite: data.isFavorite } : f));
  }, []);

  const handleDeleteFile = useCallback(async (id) => {
    await fileService.deleteFile(id);
    setRecentFiles(prev => prev.filter(f => f._id !== id));
  }, []);

  const handleRenameFile = useCallback((f) => {
    setRenameItem(f);
    setNewName(f.name);
  }, []);

  const types = [...(stats?.fileTypeStats || [])]
    .sort((a, b) => b.totalSize - a.totalSize)
    .slice(0, 5);

  const STAT_CARDS = [
    { title: 'Total files', value: stats?.totalFiles ?? '–', icon: Files, tone: 'lilac' },
    { title: 'Folders', value: stats?.totalFolders ?? '–', icon: FolderOpen, tone: 'mint' },
    { title: 'Space used', value: formatBytes(storageUsed), icon: HardDrive, tone: 'butter' },
    { title: 'In trash', value: (stats?.trashFiles ?? 0) + (stats?.trashFolders ?? 0), icon: Trash2 },
  ];

  const newFolder = () => navigate('/dashboard/files', { state: { openNewFolder: true } });

  return (
    <div>
      <div className="bento">
        {/* Greeting */}
        <section className="card s-5" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '32px', minHeight: '232px' }}>
          <div>
            <h1 className="text-page-title">{getGreeting()}, {user?.name?.split(' ')[0]}!</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginTop: '4px' }}>
              Everything in your vault, at a glance.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary only-mobile" onClick={openUpload}><Upload size={17} /> Upload files</button>
            <button className="btn btn-ink" onClick={newFolder}><FolderPlus size={17} /> New folder</button>
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard/shared')}><Share2 size={17} /> Shared files</button>
          </div>
        </section>

        {/* Storage overview */}
        <section className="card tone tone-sky s-7" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '20px' }}>Storage overview</h2>
              <p style={{ fontSize: '14px' }}>
                {formatBytes(storageUsed)} used of {formatBytes(user?.storageLimit || 0)}
              </p>
            </div>
            <p style={{ fontFamily: 'var(--font-head)', fontSize: '34px', fontWeight: 600, lineHeight: 1 }}>{storagePercent}%</p>
          </div>
          <div className="storage-bar" style={{ height: '14px' }} role="img" aria-label={`${storagePercent}% of storage used`}>
            <motion.div
              className={`storage-bar-fill ${storagePercent >= 80 ? 'warning' : ''}`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(storagePercent, 100)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
          {types.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(104px, 1fr))', gap: '10px' }}>
              {types.map((t) => (
                <div key={t._id || 'other'} style={{ background: 'var(--tile-inset)', borderRadius: '12px', padding: '10px 12px' }}>
                  <p style={{ fontSize: '13px', textTransform: 'capitalize', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t._id || 'Other'}</p>
                  <p className="mono" style={{ fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap' }}>{formatBytes(t.totalSize, 0)}</p>
                </div>
              ))}
            </div>
          ) : stats && (
            <p style={{ fontSize: '14px' }}>Upload a file to see your storage split by type.</p>
          )}
        </section>

        {/* Stats */}
        <section className="s-6 stat-grid" aria-label="Vault statistics">
          {loading && !stats
            ? [1, 2, 3, 4].map(i => <SkeletonCard key={i} />)
            : STAT_CARDS.map((card, i) => <StatsCard key={card.title} {...card} index={i} />)
          }
        </section>

        {/* Recent folders */}
        <section className="card s-6">
          <div className="tile-head">
            <h2>Recent folders</h2>
            <button className="link-btn" onClick={() => navigate('/dashboard/files')}>View all</button>
          </div>
          {recentFolders.length > 0 ? (
            <div className="folder-grid">
              {recentFolders.map((folder) => (
                <FolderCard
                  key={folder._id}
                  folder={folder}
                  onTile
                  onOpen={handleOpenFolder}
                  onDelete={handleDeleteFolder}
                  onRename={handleRenameFolder}
                  onToggleFavorite={handleToggleFavFolder}
                />
              ))}
            </div>
          ) : !foldersLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '14px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>No folders yet. Create one to keep related files together.</p>
              <button className="btn btn-secondary btn-sm" onClick={newFolder}><FolderPlus size={16} /> New folder</button>
            </div>
          )}
        </section>

        {/* Recent files */}
        <section className="card">
          <div className="tile-head">
            <h2>Recent files</h2>
            <button className="link-btn" onClick={() => navigate('/dashboard/files')}>Open My Files</button>
          </div>
          {recentFiles.length > 0 ? (
            <div className="item-rows">
              {recentFiles.slice(0, 6).map((file) => (
                <FileCard
                  key={file._id}
                  file={file}
                  compact
                  onPreview={setPreviewFile}
                  onShare={setShareFile}
                  onToggleFavorite={handleToggleFavFile}
                  onDelete={handleDeleteFile}
                  onRename={handleRenameFile}
                />
              ))}
            </div>
          ) : !filesLoading && (
            <EmptyState
              icon={Upload}
              title="Your vault is empty"
              description="Upload your first file and it will show up here."
              action={<button className="btn btn-primary" onClick={openUpload}><Upload size={17} /> Upload files</button>}
            />
          )}
        </section>
      </div>

      {/* Rename Modal */}
      <Modal isOpen={!!renameItem} onClose={() => setRenameItem(null)} title={renameItem?.isFolder ? "Rename Folder" : "Rename File"} size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="input"
            onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit()}
            placeholder="Name"
            autoFocus
          />
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" onClick={() => setRenameItem(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleRenameSubmit}>Rename</button>
          </div>
        </div>
      </Modal>

      {/* Modals */}
      {!!previewFile && (
        <Suspense fallback={null}>
          <FilePreview file={previewFile} isOpen={!!previewFile} onClose={() => setPreviewFile(null)}
            onToggleFavorite={async (id) => {
              const { data } = await fileService.toggleFavorite(id);
              setRecentFiles(prev => prev.map(f => f._id === id ? { ...f, isFavorite: data.isFavorite } : f));
            }}
            onShare={setShareFile} />
        </Suspense>
      )}
      {!!shareFile && (
        <Suspense fallback={null}>
          <ShareModal file={shareFile} isOpen={!!shareFile} onClose={() => setShareFile(null)} />
        </Suspense>
      )}
    </div>
  );
};

export default Dashboard;
