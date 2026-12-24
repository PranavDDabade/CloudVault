import { useState, useEffect, useCallback, useRef } from 'react';
import { fileService } from '../services/fileService';
import { readCache, writeCache } from '../utils/pageCache';
import toast from 'react-hot-toast';

const isAborted = (err) => err.code === 'ERR_CANCELED' || err.name === 'CanceledError';

export const useFiles = ({ folderId, fileType, sort, search } = {}) => {
  // The plain "My Files" view is remembered so it can be drawn immediately
  const cacheKey = folderId === 'root' && !fileType && !search && sort === '-createdAt' ? 'my-files' : null;
  const [files, setFiles] = useState(() => (cacheKey && readCache(cacheKey)) || []);
  const [loading, setLoading] = useState(() => !(cacheKey && readCache(cacheKey)));
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const fetchFiles = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (!(cacheKey && readCache(cacheKey))) setLoading(true);
    setError(null);
    try {
      const { data } = await fileService.getFiles(
        { page: 1, limit: 20, folderId, fileType, sort, search },
        controller.signal
      );
      setFiles(data.files || []);
      if (cacheKey) writeCache(cacheKey, data.files || []);
    } catch (err) {
      if (isAborted(err)) return;
      setError(err.message || 'Failed to load files');
    }
    if (abortRef.current === controller) setLoading(false);
  }, [folderId, fileType, sort, search, cacheKey]);

  useEffect(() => {
    fetchFiles();
    return () => abortRef.current?.abort();
  }, [fetchFiles]);

  const deleteFile = useCallback(async (id) => {
    try {
      await fileService.deleteFile(id);
      setFiles((prev) => prev.filter((f) => f._id !== id));
      toast.success('File moved to trash.');
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  }, []);

  const toggleFavorite = useCallback(async (id) => {
    try {
      const { data } = await fileService.toggleFavorite(id);
      setFiles((prev) =>
        prev.map((f) => (f._id === id ? { ...f, isFavorite: data.isFavorite } : f))
      );
      toast.success(data.message);
    } catch {
      toast.error('Failed to update favorite.');
    }
  }, []);

  const renameFile = useCallback(async (id, name) => {
    try {
      const { data } = await fileService.updateFile(id, { name });
      setFiles((prev) => prev.map((f) => (f._id === id ? data.file : f)));
      toast.success('File renamed.');
    } catch {
      toast.error('Failed to rename file.');
    }
  }, []);

  const addFiles = useCallback((newFiles) => {
    setFiles((prev) => [...newFiles, ...prev]);
  }, []);

  return {
    files, loading, error,
    fetchFiles, deleteFile, toggleFavorite, renameFile, addFiles,
  };
};
