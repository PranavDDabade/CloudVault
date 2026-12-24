import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Download, Trash2, Share2, Copy, Edit2,
  Eye, FolderInput, MoreVertical, Check,
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { formatBytes, formatDate, truncateFilename } from '../../utils/formatters';
import { getFileIcon } from '../../utils/fileIcons';
import { fileService } from '../../services/fileService';
import toast from 'react-hot-toast';

const FileList = ({
  files, onDelete, onToggleFavorite, onRename,
  selectedIds = [], onSelect,
  highlightedFileId, onShare, onPreview, onDuplicate, onMove
}) => {
  const [menuFile, setMenuFile] = useState(null);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });

  const positionMenu = (x, y) => {
    const menuWidth = 200;
    const menuHeight = 280;
    let newX = x;
    let newY = y;

    if (x + menuWidth > window.innerWidth) {
      newX = window.innerWidth - menuWidth - 10;
    }
    if (y + menuHeight > window.innerHeight) {
      newY = window.innerHeight - menuHeight - 10;
    }

    setMenuPos({ x: Math.max(10, newX), y: Math.max(10, newY) });
  };

  const handleDownload = async (file) => {
    try {
      const { data } = await fileService.downloadFile(file._id);
      const a = document.createElement('a');
      a.href = data.downloadUrl;
      a.download = file.name;
      a.click();
      toast.success('Download started!');
    } catch { toast.error('Download failed.'); }
  };

  if (!files.length) return null;

  return (
    <div className="card scroll-x" style={{ padding: 0 }}>
      <div style={{ minWidth: '720px' }}>
      {/* Header */}
      <div style={{
        display: 'grid', gridTemplateColumns: '40px minmax(0, 1fr) 90px 170px 60px 152px',
        gap: '12px', padding: '12px 18px', alignItems: 'center',
        borderBottom: '1px solid var(--border)',
        fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', background: 'var(--surface-2)',
      }}>
        <div />
        <div>Name</div>
        <div>Size</div>
        <div>Modified</div>
        <div>Status</div>
        <div />
      </div>

      {/* Rows */}
      <AnimatePresence>
        {files.map((file, idx) => {
          const fileIcon = getFileIcon(file);
          const isSelected = selectedIds.includes(file._id);
          const isHighlighted = highlightedFileId === file._id;
          const LIcon = LucideIcons[fileIcon.icon.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('')] || LucideIcons.File;

          return (
            <motion.div
              key={file._id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ delay: idx * 0.03 }}
              onClick={() => onSelect?.(file._id)}
              onDoubleClick={() => onPreview?.(file)}
              onContextMenu={(e) => {
                e.preventDefault();
                positionMenu(e.clientX, e.clientY);
                setMenuFile(file);
              }}
              style={{
                display: 'grid',
                gridTemplateColumns: '40px minmax(0, 1fr) 90px 170px 60px 152px',
                gap: '12px', padding: '12px 18px', alignItems: 'center',
                borderBottom: '1px solid var(--border)',
                cursor: 'pointer', transition: 'background 0.15s, box-shadow 0.2s',
                background: isSelected ? 'rgba(var(--primary-rgb), 0.08)' : (isHighlighted ? 'rgba(var(--primary-rgb), 0.05)' : 'transparent'),
                boxShadow: isHighlighted ? 'inset 2px 0 0 var(--primary)' : 'none',
                userSelect: 'none',
              }}
              data-file-id={file._id}
              className="hover-row"
            >
              {/* Icon */}
              <div style={{
                width: '36px', height: '36px', borderRadius: '8px',
                background: fileIcon.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <LIcon size={18} style={{ color: fileIcon.color }} />
              </div>

              {/* Name */}
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontSize: '14px', fontWeight: 600, color: 'var(--text)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {file.name}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {file.extension?.toUpperCase() || 'FILE'}
                </div>
              </div>

              {/* Size */}
              <div className="mono" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {formatBytes(file.size)}
              </div>

              {/* Date */}
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {formatDate(file.updatedAt)}
              </div>

              {/* Status */}
              <div style={{ display: 'flex', gap: '4px' }}>
                {file.isFavorite && <Star size={15} style={{ color: 'var(--star)' }} fill="currentColor" />}
                {file.isShared && <Share2 size={15} style={{ color: 'var(--primary)' }} />}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 0, justifyContent: 'flex-end', alignItems: 'center' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite?.(file._id);
                  }}
                  className="icon-btn"
                                    title={file.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                >
                  <Star size={16} style={{ color: file.isFavorite ? 'var(--star)' : 'inherit' }} fill={file.isFavorite ? 'currentColor' : 'none'} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onShare?.(file);
                  }}
                  className="icon-btn"
                  title="Share"
                >
                  <Share2 size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownload(file);
                  }}
                  className="icon-btn"
                  title="Download"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    positionMenu(e.clientX, e.clientY);
                    setMenuFile(file);
                  }}
                  className="icon-btn"
                  title="More actions"
                >
                  <MoreVertical size={16} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      </div>

      {/* Context menu */}
      {menuFile && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuFile(null)} />
          <motion.div
            className="context-menu"
            style={{ left: menuPos.x, top: menuPos.y, zIndex: 50 }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {[
              { label: 'Preview', icon: Eye, action: () => onPreview?.(menuFile) },
              { label: 'Download', icon: Download, action: () => handleDownload(menuFile) },
              { label: 'Share', icon: Share2, action: () => onShare?.(menuFile) },
              { label: 'Rename', icon: Edit2, action: () => onRename?.(menuFile) },
              { label: 'Duplicate', icon: Copy, action: () => onDuplicate?.(menuFile._id) },
              { label: 'Move', icon: FolderInput, action: () => onMove?.(menuFile) },
            ].map(({ label, icon: Icon, action }) => (
              <button key={label} className="context-menu-item" onClick={() => { action(); setMenuFile(null); }}>
                <Icon size={14} /> {label}
              </button>
            ))}
            <div style={{ height: '1px', background: 'var(--border)', margin: '4px 0' }} />
            <button className="context-menu-item danger"
              onClick={() => { onDelete?.(menuFile._id); setMenuFile(null); }}>
              <Trash2 size={14} /> Move to Trash
            </button>
          </motion.div>
        </>
      )}
    </div>
  );
};

export default FileList;
