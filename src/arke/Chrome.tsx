import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import logo from '@/assets/arke/logo.svg?url';
import { Icon } from '@/components/Icon';
import { folderIcon, placeIcon, type PlaceArt } from '@/home/icons';
import './chrome.css';

/** One of Arke's coloured pictures. */
export function Art({ svg }: { svg: string }) {
  // oxlint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- our own SVG files
  return <span className="contents" dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** Buttons of a window that is only there to show something. */
export function Tools({ names, className = '' }: { names: string[]; className?: string }) {
  return names.map((name) => (
    <span key={name} className={`tool ${className}`} aria-hidden="true">
      <Icon name={name} />
    </span>
  ));
}

export function WindowButtons() {
  return <Tools names={['win-min', 'win-max', 'win-close']} className="caption" />;
}

/** The top of an Arke window with its search box in the middle. */
export function TitleBar({ search, children }: { search?: string; children?: ReactNode }) {
  return (
    <div className="title-bar">
      <img className="logo" src={logo} alt="" />
      <Tools names={['arrow-left', 'arrow-right']} className="faint" />
      <Tools names={['refresh']} />
      {children ?? (
        <span className="search" aria-hidden="true">
          <Icon name="search" />
          <span>{search}</span>
        </span>
      )}
      <WindowButtons />
    </div>
  );
}

/** The path of a folder; the last name is the folder itself. */
export function Crumbs({ names }: { names: string[] }) {
  return (
    <div className="path">
      {names.map((name, i) => (
        <span key={name} className="crumb">
          <Icon name="chevron-right" />
          {i === names.length - 1 ? <b>{name}</b> : <span>{name}</span>}
        </span>
      ))}
    </div>
  );
}

const FAVORITES: [PlaceArt, string][] = [
  ['desktop', 'arke:place.desktop'],
  ['download', 'arke:place.downloads'],
  ['documents', 'arke:place.documents'],
];

/** The sidebar as Arke has it, for the windows further down: `children` are its tabs, which may be real ones. */
export function Sidebar({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="side">
      <div className="places" aria-hidden="true">
        <div className="nav-row heading">
          <Icon name="kf-home" />
          <span>{t('arke:home.title')}</span>
        </div>
        <div className="nav-row heading">
          <Icon name="pin" />
          <span>{t('arke:sidebar.favorites')}</span>
        </div>
        <div className="favorites">
          {FAVORITES.map(([art, name]) => (
            <span key={art}>
              <Art svg={placeIcon(art)} />
              <span>{t(name)}</span>
            </span>
          ))}
        </div>
        <div className="nav-row heading">
          <Icon name="drive" />
          <span>{t('arke:sidebar.this_pc')}</span>
        </div>
        <div className="nav-row disk">
          <Icon name="chevron-right" />
          <Art svg={placeIcon('drive', 16)} />
          <span>{t('arke:drive.local')}</span>
          <small>296 GB</small>
        </div>
        <div className="nav-row heading">
          <Icon name="globe" />
          <span>{t('arke:sidebar.network')}</span>
          <Icon name="plus" />
        </div>
        <div className="separator" />
        <div className="nav-row heading">
          <Icon name="tabs-side" />
          <span>{t('arke:sidebar.tabs')}</span>
          <Icon name="plus" />
        </div>
      </div>
      {children}
      <div className="side-foot">
        <Tools names={['settings']} />
        <i />
        <Tools names={['shelf', 'trash']} />
      </div>
    </div>
  );
}

/** A tab in such a sidebar that is only there to look at. */
export function StillTab({ name }: { name: string }) {
  return (
    <div className="nav-row on" aria-hidden="true">
      <Art svg={folderIcon} />
      <span>{name}</span>
    </div>
  );
}
