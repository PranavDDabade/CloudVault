import { useState, useEffect, Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { Share2, Link2, Download, Eye } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { shareService } from '../services/shareService';
import { EmptyState, SkeletonRow } from '../components/ui/index.jsx';
import PageHeader from '../components/ui/PageHeader';
import Segmented from '../components/ui/Segmented';
const FilePreview = lazy(() => import('../components/files/FilePreview'));
import { formatBytes, formatDate, formatShortDate } from '../utils/formatters';
import { getFileIcon } from '../utils/fileIcons';
import toast from 'react-hot-toast';

const SharedFiles = () => {
  const [tab, setTab] = useState('mine');
  const [myShares, setMyShares] = useState([]);
  const [sharedWithMe, setSharedWithMe] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewFile, setPreviewFile] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [mineRes, withMeRes] = await Promise.all([
          shareService.getMyShares(),
          shareService.getSharedWithMe(),
        ]);
        setMyShares(mineRes.data.shares || []);
        setSharedWithMe(withMeRes.data.shares || []);
      } catch {
        toast.error('Failed to load shared files');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const copyLink = async (share) => {
    const link = share.publicLink || `${window.location.origin}/#/share/${share.linkToken}`;
    if (!link || !share.linkToken) return;
    
    await navigator.clipboard.writeText(link);
    setCopiedId(share._id);
    toast.success('Link copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const disableShare = async (id) => {
    try {
      await shareService.deleteShare(id);
      setMyShares(prev => prev.filter(s => s._id !== id));
      toast.success('Share disabled.');
    } catch {
      toast.error('Failed to disable share.');
    }
  };

  const currentList = tab === 'mine' ? myShares : sharedWithMe;

  return (
    <div>
      <PageHeader
        icon={Share2}
        tone="lilac"
        title="Shared Files"
        subtitle={tab === 'mine'
          ? `${myShares.length} link${myShares.length !== 1 ? 's' : ''} shared by you`
          : `${sharedWithMe.length} link${sharedWithMe.length !== 1 ? 's' : ''} shared with you`}
      >
        <Segmented
          label="Which shares to show"
          value={tab}
          onChange={setTab}
          options={[{ id: 'mine', label: `By me (${myShares.length})` }, { id: 'with-me', label: `With me (${sharedWithMe.length})` }]}
        />
      </PageHeader>

      {loading ? (
        <div>{[...Array(4)].map((_, i) => <SkeletonRow key={i} />)}</div>
      ) : currentList.length === 0 ? (
        <EmptyState icon={Share2} title="No shared files" description={tab === 'mine' ? 'Share files to see them here' : 'Files shared with you will appear here'} />
      ) : (
        <div className="table-container">
          {currentList.map((share, idx) => {
            const isFolder = !!share.folder;
            const item = isFolder ? share.folder : share.file;
            if (!item) return null;
            
            const fileIcon = isFolder
              ? { bg: 'var(--sky)', color: item.color || 'var(--primary)' }
              : getFileIcon(item);
              
            const LIcon = isFolder
              ? LucideIcons.Folder
              : (LucideIcons[fileIcon.icon.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('')] || LucideIcons.File);

            return (
              <motion.div
                key={share._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="table-row"
                style={{ cursor: 'pointer', userSelect: 'none' }}
                onDoubleClick={() => {
                  if (isFolder) {
                    window.open(`/#/share/${share.token}`, '_blank');
                  } else {
                    window.open(`/#/share/${share.token}`, '_blank');
                  }
                }}
              >
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: fileIcon.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <LIcon size={20} style={{ color: fileIcon.color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0, marginLeft: '16px' }}>
                  <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '2px' }}>
                    {item.name}
                  </p>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    {isFolder ? 'Folder' : formatBytes(item.size)}
                    {tab === 'with-me' && share.sharedBy && ` · From ${share.sharedBy.name}`}
                    {share.expiresAt && ` · Expires ${formatShortDate(share.expiresAt)}`}
                  </p>
                </div>
                {/* Permissions */}
                <div className="row-badges">
                  {share.permissions?.canView && <span className="badge badge-primary"><Eye size={13} /> View</span>}
                  {share.permissions?.canDownload && <span className="badge badge-success"><Download size={13} /> Download</span>}
                </div>
                {/* Stats */}
                <div className="row-stats" style={{ fontSize: '14px' }}>
                  <p style={{ fontWeight: 600, color: 'var(--text)' }}>{share.accessCount || 0} views</p>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{formatDate(share.createdAt)}</p>
                </div>
                {/* Actions */}
                <div className="row-actions">
                  {tab === 'mine' && (
                    <>
                      <button onClick={() => copyLink(share)} className="btn btn-secondary btn-sm">
                        <Link2 size={14} /> {copiedId === share._id ? 'Copied!' : 'Copy Link'}
                      </button>
                      <button onClick={() => disableShare(share._id)} className="btn btn-danger btn-sm">
                        Disable
                      </button>
                    </>
                  )}
                  {tab === 'with-me' && (
                    <button 
                      onClick={() => isFolder ? toast.success('Open the link in your browser to view this folder!') : setPreviewFile(item)} 
                      className="btn btn-secondary btn-sm" 
                     
                    >
                      <Eye size={14} /> {isFolder ? 'View Folder' : 'View File'}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {!!previewFile && (
        <Suspense fallback={null}>
          <FilePreview file={previewFile} isOpen={!!previewFile} onClose={() => setPreviewFile(null)} />
        </Suspense>
      )}
    </div>
  );
};

export default SharedFiles;
