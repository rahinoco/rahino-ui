import { UserRound } from 'lucide-react';
import { useCallback, useState } from 'react';

import { cn } from '@/lib/cn';
import { toPersianDigits } from '@/utils/persianDigits';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type AvatarFallbackTone = 'neutral' | 'brand' | 'teal' | 'blue' | 'purple' | 'amber';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
  /** Color treatment shown while a photo is missing, loading, or unavailable. */
  fallbackTone?: AvatarFallbackTone;
  /** Hides the avatar from assistive technology when adjacent text identifies the person. */
  decorative?: boolean;
  /** Localized accessible name for an unnamed person. */
  unknownLabel?: string;
  className?: string;
}

function nameLetter(text: string) {
  return text.normalize('NFC').match(/\p{L}\p{M}*/u)?.[0];
}

function textLanguage(letter: string | undefined) {
  if (!letter) return undefined;
  if (/\p{Script=Arabic}/u.test(letter)) return 'fa';
  if (/\p{Script=Latin}/u.test(letter)) return 'en';
  return undefined;
}

function AvatarPhoto({ src }: { src: string }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const checkCachedImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete) setStatus(image.naturalWidth ? 'loaded' : 'failed');
  }, []);

  if (status === 'failed') return null;

  return (
    <img
      alt=""
      className="rds-avatar__image"
      data-loaded={status === 'loaded' || undefined}
      src={src}
      ref={checkCachedImage}
      onLoad={() => setStatus('loaded')}
      onError={() => setStatus('failed')}
    />
  );
}

export function Avatar({ name, src, size = 'md', fallbackTone = 'neutral', decorative, unknownLabel = 'کاربر', className }: AvatarProps) {
  const letter = nameLetter(name);
  const lang = textLanguage(letter);
  const uppercase = letter?.toUpperCase();
  const initial = lang === 'en' && uppercase && nameLetter(uppercase) === uppercase ? uppercase : letter;
  const source = src?.trim();

  return (
    <span
      className={cn('rds-avatar', className)}
      data-size={size}
      data-fallback-tone={fallbackTone}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : name.trim() || unknownLabel}
      lang={lang}
    >
      {source && <AvatarPhoto key={source} src={source} />}
      <span className="rds-avatar__fallback" aria-hidden="true">
        {initial ?? <UserRound className="rds-avatar__icon" />}
      </span>
    </span>
  );
}

export interface AvatarLabelProps extends Omit<AvatarProps, 'decorative'> {
  secondaryText?: string;
}

export function AvatarLabel({ name, secondaryText, size = 'md', unknownLabel = 'کاربر', className, ...avatar }: AvatarLabelProps) {
  const displayName = name.trim() || unknownLabel;

  return (
    <span className={cn('rds-avatar-label', className)} data-size={size}>
      <Avatar {...avatar} name={name} size={size} decorative />
      <span className="rds-avatar-label__text">
        <span className="rds-avatar-label__name">
          <bdi lang={textLanguage(nameLetter(displayName))}>{displayName}</bdi>
        </span>
        {secondaryText?.trim() && (
          <span className="rds-avatar-label__secondary">
            <bdi lang={textLanguage(nameLetter(secondaryText))}>{secondaryText}</bdi>
          </span>
        )}
      </span>
    </span>
  );
}

export interface AvatarGroupMember extends Pick<AvatarProps, 'name' | 'src' | 'fallbackTone'> {
  id: string;
}

export interface AvatarGroupProps {
  members: readonly AvatarGroupMember[];
  size?: AvatarSize;
  /** Number of people to display before the separate overflow count. */
  maxVisible?: number;
  /** Controls the overflow digits and accessible text. Direction is inherited from the layout. */
  locale?: 'fa' | 'en';
  label?: string;
  className?: string;
}

export function AvatarGroup({ members, size = 'md', maxVisible = 3, locale = 'fa', label, className }: AvatarGroupProps) {
  if (members.length === 0) return null;

  const visible = members.slice(0, Math.max(0, Math.floor(maxVisible)));
  const remaining = members.length - visible.length;
  const persian = locale === 'fa';
  const count = persian ? toPersianDigits(remaining) : String(remaining);
  const overflowLabel = persian ? `${count} نفر دیگر` : `${count} more ${remaining === 1 ? 'person' : 'people'}`;

  return (
    <ul className={cn('rds-avatar-group', className)} data-size={size} role="list" aria-label={label}>
      {visible.map(({ id, name, src, fallbackTone }, index) => (
        <li key={id} className="rds-avatar-group__item" style={{ zIndex: visible.length - index }}>
          <Avatar name={name} src={src} size={size} fallbackTone={fallbackTone} unknownLabel={persian ? 'کاربر' : 'User'} />
        </li>
      ))}
      {remaining > 0 && (
        <li className="rds-avatar-group__remainder">
          <span className="rds-avatar rds-avatar-group__count" data-size={size} role="img" aria-label={overflowLabel} lang={locale}>
            <bdi dir="ltr" aria-hidden="true">+{count}</bdi>
          </span>
        </li>
      )}
    </ul>
  );
}
