import { useState, useRef, useEffect } from 'react';

export type FileUploadStatus = 'pending' | 'uploading' | 'completed' | 'failed' | 'invalid' | 'canceled';
export type FileUploadRejection = 'type' | 'size' | 'count';
export type FileUploadMode = 'immediate' | 'manual';

export interface FileUploadEntry {
  id: string;
  file: File;
  status: FileUploadStatus;
  progress: number;
  rejection?: FileUploadRejection;
}

export type FileUploadHandler = (
  file: File,
  context: { signal: AbortSignal; onProgress: (percentage: number) => void },
) => Promise<void>;

export interface UseFileUploadOptions {
  upload: FileUploadHandler;
  mode?: FileUploadMode;
  multiple?: boolean;
  /** Comma-separated extensions, MIME types, or MIME wildcards, as in the native file input. */
  accept?: string;
  /** Maximum size per file, in bytes. */
  maxSize?: number;
  /** Maximum number of valid files retained in the queue, including completed files. */
  maxCount?: number;
}

function matchesAccept(file: File, specifiers: string[]) {
  if (!specifiers.length) return true;
  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  return specifiers.some(specifier => {
    if (specifier.startsWith('.')) return name.endsWith(specifier);
    if (specifier.endsWith('/*')) return mime.startsWith(specifier.slice(0, -1));
    return mime === specifier;
  });
}

export function useFileUpload({
  upload, mode = 'immediate', multiple = false, accept, maxSize, maxCount,
}: UseFileUploadOptions) {
  const [entries, setEntries] = useState<FileUploadEntry[]>([]);
  const [removed, setRemoved] = useState<{ entry: FileUploadEntry; index: number }>();
  const current = useRef(entries);
  const undo = useRef(removed);
  const attempts = useRef(new Map<string, AbortController>());
  const sequence = useRef(0);
  const countLimit = multiple ? maxCount ?? Infinity : Math.min(1, maxCount ?? 1);
  const specifiers = (accept ?? '').toLowerCase().split(',').map(value => value.trim()).filter(Boolean);

  useEffect(() => {
    const active = attempts.current;
    return () => {
      const controllers = [...active.values()];
      active.clear();
      controllers.forEach(controller => controller.abort());
    };
  }, []);

  function commit(next: FileUploadEntry[]) {
    current.current = next;
    setEntries(next);
  }

  function rememberRemoval(value: typeof removed) {
    undo.current = value;
    setRemoved(value);
  }

  function update(id: string, patch: Partial<FileUploadEntry>) {
    commit(current.current.map(entry => entry.id === id ? { ...entry, ...patch } : entry));
  }

  function stop(id: string) {
    const controller = attempts.current.get(id);
    attempts.current.delete(id);
    controller?.abort();
  }

  async function start(entry: FileUploadEntry) {
    if (attempts.current.has(entry.id)) return;
    const controller = new AbortController();
    attempts.current.set(entry.id, controller);
    update(entry.id, { status: 'uploading', progress: 0 });

    function finish(status: 'completed' | 'failed', progress: number) {
      if (attempts.current.get(entry.id) !== controller) return;
      attempts.current.delete(entry.id);
      update(entry.id, { status, progress });
    }

    try {
      let progress = 0;
      await upload(entry.file, {
        signal: controller.signal,
        onProgress: percentage => {
          if (attempts.current.get(entry.id) !== controller || !Number.isFinite(percentage)) return;
          const next = Math.min(100, percentage);
          if (next <= progress) return;
          progress = next;
          update(entry.id, { progress });
        },
      });
      finish('completed', 100);
    } catch {
      finish('failed', 0);
    }
  }

  function validate(file: File) {
    if (!matchesAccept(file, specifiers)) return 'type';
    if (maxSize != null && file.size > maxSize) return 'size';
  }

  function addFiles(files: Iterable<File>) {
    let next = [...current.current];
    let count = multiple ? next.filter(entry => entry.status !== 'invalid').length : 0;
    const added: FileUploadEntry[] = [];

    for (const file of files) {
      const rejection = validate(file) ?? (count >= countLimit ? 'count' : undefined);
      const entry: FileUploadEntry = {
        id: String(++sequence.current), file, progress: 0,
        status: rejection ? 'invalid' : 'pending',
        rejection,
      };
      if (!rejection && !multiple) {
        next.forEach(previous => stop(previous.id));
        next = [];
        rememberRemoval(undefined);
      }
      if (!rejection) count++;
      added.push(entry);
    }
    if (!added.length) return;
    commit([...next, ...added]);
    if (mode === 'immediate') added.filter(entry => entry.status === 'pending').forEach(entry => void start(entry));
  }

  function startPending() {
    current.current.filter(entry => entry.status === 'pending').forEach(entry => void start(entry));
  }

  function cancel(id: string) {
    if (!attempts.current.has(id)) return;
    stop(id);
    update(id, { status: 'canceled', progress: 0 });
  }

  function retry(id: string) {
    const entry = current.current.find(item => item.id === id);
    if (entry?.status === 'failed' || entry?.status === 'canceled') void start(entry);
  }

  function remove(id: string) {
    const index = current.current.findIndex(entry => entry.id === id);
    if (index < 0) return;
    const entry = current.current[index];
    stop(id);
    commit(current.current.filter(item => item.id !== id));
    rememberRemoval({
      index,
      entry: entry.status === 'uploading' ? { ...entry, status: 'canceled', progress: 0 } : entry,
    });
  }

  function canRestore(entry: FileUploadEntry) {
    return entry.status === 'invalid' || (!validate(entry.file)
      && current.current.filter(item => item.status !== 'invalid').length < countLimit);
  }

  function undoRemove() {
    const value = undo.current;
    if (!value || !canRestore(value.entry)) return;
    const next = [...current.current];
    next.splice(value.index, 0, value.entry);
    commit(next);
    rememberRemoval(undefined);
  }

  return {
    entries, mode, multiple, accept, maxSize, maxCount: Number.isFinite(countLimit) ? countLimit : undefined,
    addFiles, startPending, retry, cancel, remove, undoRemove,
    removedFile: removed?.entry.file,
    canUndoRemove: Boolean(removed && canRestore(removed.entry)),
  };
}

export type FileUploadController = ReturnType<typeof useFileUpload>;
