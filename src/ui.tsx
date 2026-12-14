import type { ReactNode } from 'react';
import type { Status } from './domain/workspace.ts';

declare const __SOLAR__: Record<'home'|'tasks'|'calendar'|'bell'|'user'|'plus'|'right'|'left'|'back'|'search'|'clock'|'layers'|'check'|'circleCheck'|'cross'|'edit'|'trash'|'inbox'|'monitor', string>;
const icons = __SOLAR__;

export function Icon({ name, size = 20 }: { name: keyof typeof icons; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
    dangerouslySetInnerHTML={{ __html: icons[name] }} />;
}

export const markUrl = import.meta.env.BASE_URL + 'padu-mark.svg';
export const formatDate = (date: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('id-ID', options).format(new Date(date.length === 10 ? date + 'T12:00:00' : date));

export function StatusLabel({ status }: { status: Status }) {
  const style = status === 'Selesai' ? 'done' : status === 'Sedang berlangsung' ? 'doing' : 'todo';
  return <span className={'status ' + style}><span aria-hidden="true" />{status}</span>;
}

export function Progress({ value, label }: { value: number; label: string }) {
  return <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
    <span style={{ width: `${value}%` }} />
  </div>;
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="empty"><span className="empty-icon"><Icon name="inbox" size={24} /></span><h2>{title}</h2>{children}</div>;
}
