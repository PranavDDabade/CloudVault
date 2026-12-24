import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, Cloud, FolderOpen } from 'lucide-react';

const UploadZone = ({ onFiles, disabled, compact = false }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      onFiles(acceptedFiles);
    }
  }, [onFiles]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    disabled,
    maxFiles: 10,
    maxSize: 100 * 1024 * 1024,
  });

  return (
    <div
      {...getRootProps()}
      className={`upload-zone ${isDragActive ? 'active' : ''}`}
      style={{
        ...(isDragReject ? { borderColor: 'var(--error)' } : {}),
        ...(disabled ? { opacity: 0.6, cursor: 'not-allowed' } : {}),
        ...(compact ? { padding: '24px', borderRadius: '16px' } : {}),
      }}
    >
      <input {...getInputProps()} />
      <motion.div
        animate={{ scale: isDragActive ? 1.05 : 1 }}
        transition={{ type: 'spring', stiffness: 300 }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px' }}
      >
        {/* Animated icon */}
        <motion.div
          animate={{ y: isDragActive ? [-6, 0, -6] : 0 }}
          transition={{ repeat: isDragActive ? Infinity : 0, duration: 1.5, ease: 'easeInOut' }}
          style={{
            width: compact ? '64px' : '90px',
            height: compact ? '64px' : '90px',
            borderRadius: '24px',
            background: 'var(--sky)', color: 'var(--on-sky)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {isDragActive ? (
            <FolderOpen size={compact ? 32 : 44} strokeWidth={1.6} />
          ) : (
            <Cloud size={compact ? 32 : 44} strokeWidth={1.6} />
          )}
        </motion.div>

        <div>
          <p style={{
            fontFamily: 'var(--font-head)',
            fontSize: compact ? '16px' : '20px', fontWeight: 600, color: 'var(--text)',
            marginBottom: '6px', letterSpacing: '-0.5px',
          }}>
            {isDragActive
              ? isDragReject ? 'This file type is not supported' : 'Drop files to upload'
              : 'Drag and drop files here'
            }
          </p>
          {!isDragActive && (
            <>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                or click to browse your computer
              </p>
              <span className="btn btn-primary"><Upload size={16} /> Choose files</span>
              {!compact && (
                <p style={{ marginTop: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
                  Images, video, documents, archives and more. Up to 10 files, 100 MB each.
                </p>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default UploadZone;
