import React, { useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Folder, MoreVertical, Edit2, Trash2, FolderInput, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const FolderCard = ({
  folder,
  onOpen,
  onDelete,
  onRename,
  onMove,
  onToggleFavorite,
  onTile = false,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });

  const handleContextMenu = (e) => {
    e.preventDefault();
    setMenuPos({ x: e.clientX, y: e.clientY });
    setShowMenu(true);
  };

  const handleMoreClick = (e) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPos({ x: Math.max(10, Math.min(rect.left, window.innerWidth - 216)), y: Math.min(rect.bottom + 8, window.innerHeight - 220) });
    setShowMenu(true);
  };

  const handleToggleFav = async (e) => {
    e.stopPropagation();
    if (onToggleFavorite) {
      await onToggleFavorite(folder._id, !folder.isFavorite);
    }
  };

  return (
    <>
      <div
        className="item-row"
        role="button"
        tabIndex={0}
        aria-label={`Open folder ${folder.name}`}
        style={{ background: onTile ? 'var(--surface-2)' : 'var(--surface)', ...(onTile ? {} : { borderColor: 'var(--border)' }) }}
        onContextMenu={handleContextMenu}
        onClick={() => onOpen?.(folder._id)}
        onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onOpen?.(folder._id); }}
      >
        <Folder size={24} style={{ color: folder.color || 'var(--primary)', flexShrink: 0 }} fill="currentColor" />
        <div className="grow">
          <p className="item-name" title={folder.name}>{folder.name}</p>
          <p className="item-meta">
            {folder.fileCount || 0} file{folder.fileCount !== 1 ? 's' : ''}
            {folder.subfolderCount > 0 && ` · ${folder.subfolderCount} folder${folder.subfolderCount !== 1 ? 's' : ''}`}
          </p>
        </div>
        <div style={{ display: 'flex' }}>
          <button
            type="button"
            className={`icon-btn ${folder.isFavorite ? 'starred' : ''}`}
            onClick={handleToggleFav}
            aria-label={folder.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star size={15} fill={folder.isFavorite ? 'currentColor' : 'none'} />
          </button>
          <button type="button" className="icon-btn" onClick={handleMoreClick} aria-label="More actions">
            <MoreVertical size={16} />
          </button>
        </div>
      </div>

      {/* Dropdown Menu */}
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
              <button className="context-menu-item" onClick={() => { onOpen?.(folder._id); setShowMenu(false); }}>
                <Folder size={14} /> Open
              </button>
              <button className="context-menu-item" onClick={() => { onRename?.(folder); setShowMenu(false); }}>
                <Edit2 size={14} /> Rename
              </button>
              {onMove && <button className="context-menu-item" onClick={() => { onMove?.(folder); setShowMenu(false); }}>
                <FolderInput size={14} /> Move
              </button>}
              <div style={{ height: '1px', background: 'var(--border)', margin: '4px 0' }} />
              <button className="context-menu-item danger" onClick={() => { onDelete?.(folder._id); setShowMenu(false); }}>
                <Trash2 size={14} /> Move to Trash
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default memo(FolderCard);
