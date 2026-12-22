import { Archive, Eye, File as GenericFile, FileSpreadsheet, FileText, Image, RefreshCw, Upload, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type CSSProperties, type DragEvent, type ReactNode } from 'react';

import Button from '../Button';
import IconButton from '../IconButton';
import Modal, { type ModalProps } from '../Modal';
import { Tooltip } from '../Tooltip';
import type { FileUploadController, FileUploadEntry, FileUploadRejection, FileUploadStatus } from './useFileUpload';

export type FileUploadVariant = 'button' | 'compact' | 'dropzone' | 'dropzone-list' | 'single' | 'image';

export interface FileUploadLabels {
  label: string;
  instruction: string;
  browse: string;
  replace: string;
  remove: string;
  cancel: string;
  retry: string;
  preview: string;
  confirm: string;
  close: string;
  undo: string;
  removed: (file: File) => string;
  restrictions: (limits: Pick<FileUploadController, 'accept' | 'maxSize' | 'maxCount'>) => ReactNode;
  rejection: (reason: FileUploadRejection, limits: FileUploadController) => string;
  status: Record<FileUploadStatus, string>;
  size: (bytes: number) => string;
  progress: (percentage: number) => string;
}

function formatSize(bytes: number, locale: string, units: string[]) {
  const index = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log(bytes || 1) / Math.log(1024))));
  return `${(bytes / 1024 ** index).toLocaleString(locale, { maximumFractionDigits: 1 })} ${units[index]}`;
}

const faSize = (bytes: number) => formatSize(bytes, 'fa-IR', ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت']);

const defaultLabels: FileUploadLabels = {
  label: 'بارگذاری فایل',
  instruction: 'فایل‌ها را اینجا رها کنید',
  browse: 'انتخاب فایل',
  replace: 'جایگزینی فایل',
  remove: 'حذف فایل',
  cancel: 'لغو بارگذاری',
  retry: 'تلاش دوباره',
  preview: 'پیش‌نمایش تصویر',
  confirm: 'شروع بارگذاری',
  close: 'بستن',
  undo: 'بازگردانی',
  removed: file => `«${file.name}» حذف شد`,
  restrictions: ({ accept, maxSize, maxCount }) => [
    accept && `فرمت‌های مجاز: ${accept}`,
    maxSize != null && `حداکثر حجم هر فایل: ${faSize(maxSize)}`,
    maxCount != null && `حداکثر تعداد: ${maxCount.toLocaleString('fa-IR')}`,
  ].filter(Boolean).join(' · '),
  rejection: (reason, { maxSize, maxCount }) => {
    if (reason === 'type') return 'نوع این فایل مجاز نیست';
    if (reason === 'size') return `حجم فایل از ${faSize(maxSize ?? 0)} بیشتر است`;
    return `حداکثر ${maxCount?.toLocaleString('fa-IR')} فایل مجاز است`;
  },
  status: {
    pending: 'در انتظار بارگذاری',
    uploading: 'در حال بارگذاری',
    completed: 'بارگذاری شد',
    failed: 'بارگذاری ناموفق بود. دوباره تلاش کنید',
    invalid: 'فایل نامعتبر',
    canceled: 'بارگذاری لغو شد',
  },
  size: faSize,
  progress: percentage => `${Math.floor(percentage).toLocaleString('fa-IR')}٪`,
};

interface UploadViewProps {
  controller: FileUploadController;
  disabled?: boolean;
  labels?: Partial<FileUploadLabels>;
  className?: string;
}

export interface FileUploadProps extends UploadViewProps {
  variant?: FileUploadVariant;
  /** Supply an icon to the native picker button, or replace the default area icon. */
  icon?: ReactNode;
  /** Custom restrictions displayed below the dropzone. */
  restrictions?: ReactNode;
}

function fileIcon(file: File) {
  if (file.type.startsWith('image/') || /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(file.name)) return Image;
  if (/\.(csv|ods|xlsx?)$/i.test(file.name)) return FileSpreadsheet;
  if (/\.(7z|gz|rar|tar|zip)$/i.test(file.name)) return Archive;
  if (file.type.startsWith('text/') || /\.(docx?|md|pdf|rtf|txt)$/i.test(file.name)) return FileText;
  return GenericFile;
}

function UploadItem({
  entry, controller, labels, disabled, thumbnails, preview, restoreFocus,
}: {
  entry: FileUploadEntry;
  controller: FileUploadController;
  labels: FileUploadLabels;
  disabled: boolean;
  thumbnails: boolean;
  preview?: (entry: FileUploadEntry, src: string) => void;
  restoreFocus: () => void;
}) {
  const { id, file, status, progress, rejection } = entry;
  const Icon = fileIcon(file);
  const [src, setSrc] = useState('');
  const [imageReady, setImageReady] = useState(false);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const nameId = useId();
  const isUploading = status === 'uploading';
  const canRetry = status === 'failed' || status === 'canceled';
  const canThumbnail = thumbnails && Icon === Image && status !== 'invalid';

  useEffect(() => {
    if (!canThumbnail) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [canThumbnail, file]);

  const detail = rejection ? labels.rejection(rejection, controller) : labels.status[status];
  const primaryLabel = isUploading ? labels.cancel : labels.remove;
  return (
    <li className="rds-file-upload__item" data-status={status} aria-labelledby={nameId}>
      {isUploading && <span className="rds-file-upload__fill" aria-hidden="true"
        style={{ '--rds-file-upload-progress': `${progress}%` } as CSSProperties} />}
      <span className="rds-file-upload__visual" aria-hidden="true">
        {!imageReady && <Icon />}
        {canThumbnail && src && (
          <img src={src} alt="" hidden={!imageReady} onLoad={() => setImageReady(true)} onError={() => setImageReady(false)} />
        )}
      </span>
      <div className="rds-file-upload__copy">
        <bdi id={nameId} className="rds-file-upload__name rds-type-label-md" title={file.name}>{file.name}</bdi>
        <div className="rds-file-upload__details rds-type-body-sm">
          <bdi>{labels.size(file.size)}</bdi>
          <span className="rds-file-upload__detail" role={rejection ? 'alert' : 'status'}>{detail}</span>
          {isUploading && <bdi role="progressbar" aria-label={`${labels.status.uploading}: ${file.name}`}
            aria-valuenow={Math.floor(progress)} aria-valuetext={labels.progress(progress)}>{labels.progress(progress)}</bdi>}
        </div>
      </div>
      <div className="rds-file-upload__actions">
        {imageReady && preview && (
          <Tooltip content={labels.preview}>
            <IconButton appearance="ghost" size="sm" disabled={disabled} aria-label={`${labels.preview}: ${file.name}`}
              onClick={() => preview(entry, src)}><Eye /></IconButton>
          </Tooltip>
        )}
        {canRetry && (
          <Tooltip content={labels.retry}>
            <IconButton appearance="ghost" size="sm" disabled={disabled} aria-label={`${labels.retry}: ${file.name}`}
              onClick={() => { primaryRef.current?.focus(); controller.retry(id); }}><RefreshCw /></IconButton>
          </Tooltip>
        )}
        <Tooltip content={primaryLabel}>
          <IconButton ref={primaryRef} appearance="ghost" size="sm" disabled={disabled} aria-label={`${primaryLabel}: ${file.name}`}
            onClick={() => {
              if (isUploading) controller.cancel(id);
              else { restoreFocus(); controller.remove(id); }
            }}><X /></IconButton>
        </Tooltip>
      </div>
    </li>
  );
}

function UploadView({
  controller, variant = 'dropzone-list', disabled = false, labels: overrides, className,
  icon, restrictions, inModal = false,
}: FileUploadProps & { inModal?: boolean }) {
  const labels = { ...defaultLabels, ...overrides, status: { ...defaultLabels.status, ...overrides?.status } };
  const inputRef = useRef<HTMLInputElement>(null);
  const browseRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const [preview, setPreview] = useState<{ id: string; src: string }>();
  const restrictionsId = useId();
  const labelId = useId();
  const fullArea = variant !== 'compact' && variant !== 'button';
  const showList = fullArea && variant !== 'dropzone';
  const invalidEntries = controller.entries.filter(entry => entry.status === 'invalid');
  const rows = showList ? controller.entries : invalidEntries;
  const currentFile = controller.entries.find(entry => entry.id === preview?.id)?.file;
  const rules = restrictions ?? labels.restrictions(controller);
  const browse = () => inputRef.current?.click();
  const focusPicker = () => browseRef.current?.focus();
  const browseLabel = variant === 'single' && controller.entries.some(entry => entry.status !== 'invalid')
    ? labels.replace
    : labels.browse;

  function onDragEnter(event: DragEvent) {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    dragDepth.current++;
    setDragging(true);
  }

  function onDragLeave() {
    if (dragDepth.current === 0) return;
    dragDepth.current--;
    if (dragDepth.current === 0) setDragging(false);
  }

  function onDragOver(event: DragEvent) {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
  }

  function onDrop(event: DragEvent) {
    if (!event.dataTransfer.files.length && !event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (!disabled) controller.addFiles(event.dataTransfer.files);
  }

  const browseButton = (
    <Button ref={browseRef} appearance={variant === 'button' ? 'soft' : 'ghost'} intent="brand"
      className="rds-file-upload__browse" size={variant === 'compact' ? 'sm' : 'md'}
      aria-describedby={fullArea && rules ? restrictionsId : undefined}
      disabled={disabled} iconStart={variant === 'button' ? icon : undefined} onClick={browse}>
      {variant === 'button' ? labels.label : browseLabel}
    </Button>
  );

  return (
    <div className={['rds-file-upload', className].filter(Boolean).join(' ')} data-variant={variant}>
      <input ref={inputRef} type="file" hidden accept={controller.accept} multiple={controller.multiple}
        disabled={disabled}
        onChange={event => {
          if (event.currentTarget.files) controller.addFiles(event.currentTarget.files);
          event.currentTarget.value = '';
        }} />
      {variant === 'button' ? browseButton : (
        <div className="rds-file-upload__area" role="group" aria-labelledby={labelId}
          data-disabled={disabled || undefined} data-dragging={(dragging && !disabled) || undefined}
          data-invalid={invalidEntries.length > 0 || undefined}
          onDragEnter={onDragEnter} onDragLeave={onDragLeave} onDragOver={onDragOver} onDrop={onDrop}>
          <span className="rds-file-upload__area-icon" aria-hidden="true">{icon ?? <Upload />}</span>
          <span id={labelId} className="rds-type-label-md">{fullArea ? labels.instruction : labels.label}</span>
          {browseButton}
          {fullArea && rules && <span id={restrictionsId} className="rds-file-upload__rules rds-type-body-sm">{rules}</span>}
        </div>
      )}
      {rows.length > 0 && (
        <ul className="rds-file-upload__list" role="list" aria-label={showList ? labels.label : labels.status.invalid}>
          {rows.map(entry => (
            <UploadItem key={entry.id} entry={entry} controller={controller} labels={labels} disabled={disabled}
              thumbnails={variant === 'image'}
              preview={(item, src) => setPreview({ id: item.id, src })} restoreFocus={focusPicker} />
          ))}
        </ul>
      )}
      {controller.removedFile && (
        <div className="rds-file-upload__undo">
          <bdi className="rds-type-body-sm" role="status">{labels.removed(controller.removedFile)}</bdi>
          <Button appearance="ghost" intent="brand" size="sm" disabled={disabled || !controller.canUndoRemove}
            onClick={() => { focusPicker(); controller.undoRemove(); }}>{labels.undo}</Button>
        </div>
      )}
      {showList && !inModal && controller.mode === 'manual' && controller.entries.some(entry => entry.status === 'pending') && (
        <Button className="rds-file-upload__confirm" appearance="solid" intent="brand"
          disabled={disabled} onClick={() => { focusPicker(); controller.startPending(); }}>{labels.confirm}</Button>
      )}
      {variant === 'image' && (
        <Modal isOpen={Boolean(currentFile)} onClose={() => setPreview(undefined)} closeLabel={labels.close}
          title={currentFile && <bdi className="rds-file-upload__preview-name">{currentFile.name}</bdi>}>
          {currentFile && <img className="rds-file-upload__preview" src={preview?.src} alt={currentFile.name} />}
        </Modal>
      )}
    </div>
  );
}

export function FileUpload(props: FileUploadProps) {
  return <UploadView {...props} />;
}

export interface FileUploadModalProps extends UploadViewProps, Pick<ModalProps, 'isOpen' | 'onClose' | 'title' | 'size' | 'returnFocusRef'> {
  restrictions?: ReactNode;
}

export function FileUploadModal({
  isOpen, onClose, title, size, returnFocusRef, labels, controller, disabled, className, restrictions,
}: FileUploadModalProps) {
  const copy = { ...defaultLabels, ...labels };
  const closeRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const hasPending = controller.entries.some(entry => entry.status === 'pending');
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title ?? copy.label} size={size} closeLabel={copy.close}
      returnFocusRef={returnFocusRef}
      footer={(
        <>
          {controller.mode === 'manual' && (
            <Button appearance="solid" intent="brand" disabled={disabled || !hasPending}
              onClick={() => { closeRef.current?.focus(); controller.startPending(); }}>{copy.confirm}</Button>
          )}
          <Button ref={closeRef} onClick={onClose}>{copy.close}</Button>
        </>
      )}>
      <UploadView controller={controller} labels={labels} disabled={disabled} className={className}
        restrictions={restrictions} inModal />
    </Modal>
  );
}
