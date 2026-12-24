import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FolderOpen, Share2, Star, Trash2,
  BarChart2, Settings, Shield, LogOut, X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/index.jsx';
import Logo from '../ui/Logo';
import { formatBytes } from '../../utils/formatters';

const NAV_ITEMS = [
  { label: 'Dashboard',       path: '/dashboard',          icon: LayoutDashboard },
  { label: 'My Files',        path: '/dashboard/files',    icon: FolderOpen },
  { label: 'Shared Files',    path: '/dashboard/shared',   icon: Share2 },
  { label: 'Favorites',       path: '/dashboard/favorites',icon: Star },
  { label: 'Trash',           path: '/dashboard/trash',    icon: Trash2 },
];

const SideLink = ({ label, path, icon: Icon, onClose }) => (
  <NavLink
    to={path}
    end={path === '/dashboard'}
    className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
    onClick={() => onClose?.()}
  >
    <Icon size={18} />
    <span>{label}</span>
  </NavLink>
);

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const storagePercent = user?.storageLimit ? Math.round(((user.storageUsed || 0) / user.storageLimit) * 100) : 0;
  const isWarning = storagePercent >= 80;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-30 md:hidden"
            style={{ background: 'var(--overlay)' }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 8px 22px' }}>
          <NavLink to="/dashboard" style={{ textDecoration: 'none' }}>
            <Logo />
          </NavLink>
          <button className="icon-btn md:hidden" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {NAV_ITEMS.map((item) => <SideLink key={item.path} {...item} onClose={onClose} />)}
          <div style={{ height: '1px', background: 'var(--border)', margin: '10px 8px' }} />
          <SideLink label="Analytics" path="/dashboard/analytics" icon={BarChart2} onClose={onClose} />
          {isAdmin && <SideLink label="Admin Panel" path="/dashboard/admin" icon={Shield} onClose={onClose} />}
          <SideLink label="Settings" path="/dashboard/settings" icon={Settings} onClose={onClose} />
        </nav>

        {user && (
          <div className="tone tone-sky" style={{ borderRadius: 'var(--radius-inner)', padding: '14px', margin: '16px 0 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, marginBottom: '10px' }}>
              <span>Storage</span>
              <span>{storagePercent}%</span>
            </div>
            <div className="storage-bar" style={{ height: '8px' }}>
              <motion.div
                className={`storage-bar-fill ${isWarning ? 'warning' : ''}`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(storagePercent, 100)}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            <p style={{ fontSize: '13px', marginTop: '8px' }}>
              {formatBytes(user.storageUsed)} of {formatBytes(user.storageLimit)}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 4px 0', borderTop: '1px solid var(--border)' }}>
          <Avatar src={user?.avatar} name={user?.name} size={36} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="item-name">{user?.name}</p>
            <p className="item-meta" style={{ textTransform: 'capitalize' }}>{user?.plan || 'free'} plan</p>
          </div>
          <button className="icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
            <LogOut size={17} />
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
