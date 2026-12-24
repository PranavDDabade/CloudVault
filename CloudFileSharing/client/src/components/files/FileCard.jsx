import React, { useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Download, Trash2, Share2, Copy, Edit2,
  MoreVertical, Eye, FolderInput,
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { formatBytes, formatDate, truncateFilename } from '../../utils/formatters';
import { getFileIcon } from '../../utils/fileIcons';
import { fileService } from '../../services/fileService';
import toast from 'react-hot-toast';

const FileCard = ({ file, onDelete, onToggleFavorite, onRename, onShare, onPreview, onDuplicate, onMove, selected, onSelect, highlighted, compact = false }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });

  const fileIcon = getFileIcon(file);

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

  const handleContextMenu = (e) => {
    e.preventDefault();
    positionMenu(e.clientX, e.clientY);
    setShowMenu(true);
  };

  const handleDownload = async () => {
    try {
      const { data } = await fileService.downloadFile(file._id);
      const a = document.createElement('a');
      a.href = data.downloadUrl;
      a.download = file.name;
      a.click();
      toast.success('Download started!');
    } catch {
      toast.error('Download failed.');
    }
  };

  const isImage = file.mimeType?.startsWith('image/') && file.previewUrl;
  const isVideo = file.mimeType?.startsWith('video/') && file.previewUrl;
  const isPdf = file.mimeType === 'application/pdf' && file.previewUrl;

  const LIcon = LucideIcons[fileIcon.icon.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('')]
    || LucideIcons.File;

  const openMenu = (e) => {
    e.stopPropagation();
    positionMenu(e.clientX, e.clientY);
    setShowMenu(true);
  };
  const act = (fn) => (e) => { e.stopPropagation(); fn(); };

  const starButton = (
    <button
      type="button"
      className={`icon-btn ${file.isFavorite ? 'starred' : ''}`}
      onClick={act(() => onToggleFavorite?.(file._id))}
      aria-label={file.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      title={file.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Star size={16} fill={file.isFavorite ? 'currentColor' : 'none'} />
    </button>
  );
  const quickActions = (
    <>
      <button type="button" className="icon-btn" onClick={act(() => onPreview?.(file))} aria-label="Preview" title="Preview"><Eye size={16} /></button>
      <button type="button" className="icon-btn" onClick={act(() => onShare?.(file))} aria-label="Share" title="Share"><Share2 size={16} /></button>
      <button type="button" className="icon-btn" onClick={act(handleDownload)} aria-label="Download" title="Download"><Download size={16} /></button>
    </>
  );
  const moreButton = (
    <button type="button" className="icon-btn" onClick={openMenu} aria-label="More actions" title="More actions"><MoreVertical size={16} /></button>
  );

  return (
    <>
      {compact ? (
        <div
          className="item-row"
          data-file-id={file._id}
          onContextMenu={handleContextMenu}
          onDoubleClick={() => onPreview?.(file)}
        >
          <LIcon size={20} style={{ color: fileIcon.color, flexShrink: 0 }} />
          <div className="grow">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span className="item-name" title={file.name}>{file.name}</span>
              {file.isShared && <span className="badge badge-primary" style={{ padding: '1px 8px' }}>Shared</span>}
            </div>
            <p className="item-meta"><span className="mono">{formatBytes(file.size)}</span> · {formatDate(file.createdAt)}</p>
          </div>
          <div style={{ display: 'flex' }}>
            {starButton}
            <span className="hidden sm:contents">{quickActions}</span>
            {moreButton}
          </div>
        </div>
      ) : (
        <motion.div
          className={`file-card ${selected ? 'card-selected' : ''}`}
          data-file-id={file._id}
          style={{ userSelect: 'none', padding: '12px', ...(highlighted ? { boxShadow: '0 0 0 2px var(--primary)' } : {}) }}
          onContextMenu={handleContextMenu}
          onClick={() => onSelect?.(file._id)}
          onDoubleClick={() => onPreview?.(file)}
          layout
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div style={{
            height: '124px', borderRadius: 'var(--radius-inner)', marginBottom: '12px',
            overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: fileIcon.bg, position: 'relative',
          }}>
            <LIcon size={40} strokeWidth={1.6} style={{ color: fileIcon.color }} />
            {isImage && (
              <img
                src={file.previewUrl}
                alt={file.name}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                loading="lazy"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            )}
            {isVideo && (
              <video
                src={file.previewUrl}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                muted
                preload="metadata"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            )}
            {isPdf && (
              <iframe
                src={`${file.previewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                title={file.name}
                tabIndex={-1}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none', pointerEvents: 'none' }}
                scrolling="no"
              />
            )}
            <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'var(--surface)', borderRadius: '10px', boxShadow: 'var(--shadow-sm)' }}>
              {starButton}
            </div>
            {file.isShared && (
              <span className="badge badge-primary" style={{ position: 'absolute', top: '8px', left: '8px' }}>Shared</span>
            )}
          </div>

          <div style={{ flex: 1, padding: '0 4px', minWidth: 0 }}>
            <p className="item-name" style={{ fontSize: '15px' }} title={file.name}>{truncateFilename(file.name, 25)}</p>
            <p className="item-meta"><span className="mono">{formatBytes(file.size)}</span> · {formatDate(file.createdAt)}</p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
            <div style={{ display: 'flex' }}>{quickActions}</div>
            {moreButton}
          </div>
        </motion.div>
      )}

      {/* Context Menu */}
      <AnimatePresence>
        {showMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
            <motion.div
              className="context-menu"
              style={{ left: menuPos.x, top: menuPos.y, zIndex: 50 }}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ duration: 0.15 }}
            >
              <button className="context-menu-item" onClick={() => { onPreview?.(file); setShowMenu(false); }}>
                <Eye size={14} /> Preview
              </button>
              <button className="context-menu-item" onClick={() => { handleDownload(); setShowMenu(false); }}>
                <Download size={14} /> Download
              </button>
              <button className="context-menu-item" onClick={() => { onShare?.(file); setShowMenu(false); }}>
                <Share2 size={14} /> Share
              </button>
              <button className="context-menu-item" onClick={() => { onRename?.(file); setShowMenu(false); }}>
                <Edit2 size={14} /> Rename
              </button>
              {onDuplicate && <button className="context-menu-item" onClick={() => { onDuplicate?.(file._id); setShowMenu(false); }}>
                <Copy size={14} /> Duplicate
              </button>}
              {onMove && <button className="context-menu-item" onClick={() => { onMove?.(file); setShowMenu(false); }}>
                <FolderInput size={14} /> Move
              </button>}
              <div style={{ height: '1px', background: 'var(--border)', margin: '4px 0' }} />
              <button className="context-menu-item danger"
                onClick={() => { onDelete?.(file._id); setShowMenu(false); }}>
                <Trash2 size={14} /> Move to Trash
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default memo(FileCard);
