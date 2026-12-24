import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Download, AlertTriangle, ZoomIn, ZoomOut } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { shareService } from '../services/shareService';
import { formatBytes } from '../utils/formatters';
import { getFileIcon } from '../utils/fileIcons';
import toast from 'react-hot-toast';
import Logo from '../components/ui/Logo';

function PublicShare() {
  const { token } = useParams();
  const [share, setShare] = useState(null);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [isDownloading, setIsDownloading] = useState(false);

  const fetchShareDetails = async (passVal = null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await shareService.getShareByToken(token, passVal);
      const shareData = response.data.share;
      setShare(shareData);
      setRequiresPassword(false);
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message || err.message || 'Failed to load share link';
      
      if (status === 401) {
        setRequiresPassword(true);
        if (passVal) throw err; // throw to let handlePasswordSubmit catch it
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShareDetails();
  }, [token]);

  // Polling to ensure password hasn't been changed while viewing
  useEffect(() => {
    if (!share || (requiresPassword && !password)) return;
    
    const interval = setInterval(async () => {
      try {
        await shareService.getShareByToken(token, password || null);
      } catch (err) {
        if (err.response?.status === 401) {
          setShare(null);
          setPassword('');
          setRequiresPassword(true);
          toast.error('The password for this file has been changed or added. Please re-enter.');
        } else if (err.response?.status === 410 || err.response?.status === 404) {
          setShare(null);
          setRequiresPassword(false);
          setError(err.response?.data?.message || 'This share link is no longer available.');
        }
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [share, token, password, requiresPassword]);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      toast.error('Password is required');
      return;
    }
    setVerifying(true);
    try {
      await fetchShareDetails(password);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Incorrect password');
      setPassword('');
    } finally {
      setVerifying(false);
    }
  };

  const handleDownload = async () => {
    if (!share?.file) return;
    setIsDownloading(true);
    try {
      // Pass the password to the download endpoint if it exists
      const dlResponse = await shareService.downloadViaShare(token, password || null);
      const downloadUrl = dlResponse.data.downloadUrl;
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = share.file.name;
      a.click();
      toast.success('Download started!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to download file');
    } finally {
      setIsDownloading(false);
    }
  };

  if (loading && !share && !requiresPassword) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          style={{ width: '40px', height: '40px', border: '3px solid var(--surface-3)', borderTopColor: 'var(--primary)', borderRadius: '50%' }} />
        <p style={{ color: 'var(--text-secondary)', marginTop: '16px', fontSize: '15px' }}>Loading secure share link...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ background: 'var(--surface)', padding: '40px', borderRadius: 'var(--radius-card)', border: '1px solid var(--border)', maxWidth: '440px', textAlign: 'center', zIndex: 1, boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <AlertTriangle size={32} style={{ color: 'var(--on-rose)' }} />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', marginBottom: '12px' }}>Access Denied</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6, marginBottom: '32px' }}>{error}</p>
          <Link to="/" className="btn btn-secondary" style={{ textDecoration: 'none', display: 'inline-flex', width: '100%', justifyContent: 'center' }}>
            Go Home
          </Link>
        </motion.div>
      </div>
    );
  }

  if (requiresPassword) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' }}>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ background: 'var(--surface)', padding: '40px', borderRadius: 'var(--radius-card)', border: '1px solid var(--border)', maxWidth: '400px', width: '100%', zIndex: 1, boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: 'var(--sky)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <Lock size={30} style={{ color: 'var(--on-sky)' }} />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text)', marginBottom: '8px', textAlign: 'center' }}>Password Protected</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'center', marginBottom: '24px' }}>
            This link is secure. Please enter the password to access the file.
          </p>
          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="input" style={{ height: '42px' }} disabled={verifying} autoFocus />
            <button className="btn btn-primary" style={{ height: '42px', justifyContent: 'center' }} disabled={verifying}>
              {verifying ? 'Verifying...' : 'Access File'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  if (!share || !share.file) return null;

  const file = share.file;
  const isImage = file.mimeType?.startsWith('image/');
  const isVideo = file.mimeType?.startsWith('video/');
  const isAudio = file.mimeType?.startsWith('audio/');
  const isPdf = file.mimeType === 'application/pdf';
  const canPreview = (isImage || isVideo || isAudio || isPdf) && file.previewUrl;

  const fileIcon = getFileIcon(file);
  const LIcon = LucideIcons[fileIcon.icon.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('')] || LucideIcons.File;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Header Bar */}
      <header className="share-header">
        <Link to="/" style={{ textDecoration: 'none' }}><Logo size={36} /></Link>
        <button onClick={handleDownload} disabled={isDownloading} className="btn btn-primary btn-sm">
          <Download size={14} /> {isDownloading ? 'Starting...' : 'Download File'}
        </button>
      </header>

      {/* Main Share view */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className={`share-grid ${canPreview ? 'has-preview' : ''}`} style={{ flex: 1, minHeight: 0 }}>
          
          {/* File Preview area */}
          {canPreview ? (
            <div className="share-preview">
              {isImage && (
                <>
                  <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', gap: '8px', zIndex: 20 }}>
                    <button onClick={() => setZoom(z => Math.min(z + 0.25, 3))} className="btn btn-secondary btn-sm" style={{ padding: '6px', minWidth: '36px' }}>
                      <ZoomIn size={16} />
                    </button>
                    <button onClick={() => setZoom(z => Math.max(z - 0.25, 0.5))} className="btn btn-secondary btn-sm" style={{ padding: '6px', minWidth: '36px' }}>
                      <ZoomOut size={16} />
                    </button>
                  </div>
                  <img src={file.previewUrl} alt={file.name} style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', transform: `scale(${zoom})`, transition: 'transform 0.2s' }} />
                </>
              )}
              {isVideo && (
                <video controls style={{ maxWidth: '90%', maxHeight: '80vh', borderRadius: '12px' }}>
                  <source src={file.previewUrl} type={file.mimeType} />
                </video>
              )}
              {isAudio && (
                <div style={{ padding: '40px', textAlign: 'center', background: 'var(--surface)', borderRadius: '24px', border: '1px solid var(--border)', maxWidth: '440px', width: '100%', margin: '0 24px', boxShadow: 'var(--shadow-lg)' }}>
                  <div style={{ fontSize: '64px', marginBottom: '20px' }}>🎵</div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text)', marginBottom: '8px' }}>{file.name}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>{formatBytes(file.size)}</p>
                  <audio controls src={file.previewUrl} style={{ width: '100%' }} />
                </div>
              )}
              {isPdf && (
                <iframe src={file.previewUrl} style={{ width: '100%', height: '100%', border: 'none' }} title={file.name} />
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(16px, 3vw, 32px)' }}>
              <div className="bento" style={{ width: '100%', maxWidth: '960px' }}>
                <div className="card tone tone-sky s-5" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                  <span style={{ width: '120px', height: '120px', borderRadius: '28px', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <LIcon size={56} strokeWidth={1.5} style={{ color: fileIcon.color }} />
                  </span>
                </div>
                <div className="card s-7" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '32px' }}>
                  <div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>{share.sharedBy?.name || 'Someone'} shared a file with you</p>
                    <h1 style={{ fontSize: 'clamp(24px, 3vw, 34px)', lineHeight: 1.2, marginTop: '6px', overflowWrap: 'anywhere' }}>{file.name}</h1>
                  </div>
                  <div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                      <span className="badge badge-primary">{formatBytes(file.size)}</span>
                      {share.expiresAt && <span className="badge badge-warning">Available until {new Date(share.expiresAt).toLocaleDateString()}</span>}
                    </div>
                    <button className="btn btn-primary" onClick={handleDownload} disabled={isDownloading}>
                      <Download size={17} /> {isDownloading ? 'Starting...' : 'Download file'}
                    </button>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '14px' }}>This type of file can't be previewed in the browser.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info Details panel (Only shown if preview is active) */}
          {canPreview && (
            <div className="share-details">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Shared File</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: fileIcon.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <LIcon size={24} style={{ color: fileIcon.color }} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</p>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{formatBytes(file.size)}</p>
                    </div>
                  </div>
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Details</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Shared By</span>
                      <span style={{ fontWeight: 500, color: 'var(--text)' }}>{share.sharedBy?.name || 'Unknown'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Created On</span>
                      <span style={{ fontWeight: 500, color: 'var(--text)' }}>{new Date(share.createdAt).toLocaleDateString()}</span>
                    </div>
                    {share.expiresAt && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>Expires On</span>
                        <span style={{ fontWeight: 500, color: 'var(--warning)' }}>{new Date(share.expiresAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '32px' }}>
                <button className="btn btn-secondary" onClick={handleDownload} disabled={isDownloading} style={{ width: '100%', justifyContent: 'center', height: '44px' }}>
                  <Download size={15} /> {isDownloading ? 'Starting...' : 'Download File'}
                </button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default PublicShare;
