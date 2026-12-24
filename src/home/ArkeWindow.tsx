import { useTranslation } from 'react-i18next';
import logo from '@/assets/arke/logo.svg?url';
import { Art } from '@/arke/Chrome';
import { Icon } from '@/components/Icon';
import { placeIcon } from './icons';
import './window.css';

interface ToolProps {
  icon: string;
  label: string;
  /** What actions.ts does when it is pressed. */
  does?: string;
  id?: string;
  className?: string;
  keys?: string;
}

function Tool({ icon, label, does, id, className = '', keys }: ToolProps) {
  return (
    <button
      type="button"
      className={`tool ${className}`}
      id={id}
      data-do={does}
      aria-label={label}
      title={keys ? `${label} (${keys})` : label}
    >
      <Icon name={icon} />
    </button>
  );
}

/** One folder with its buttons, path and list. The second one is only there when the tab is divided. */
function Folder({ first }: { first: boolean }) {
  const { t } = useTranslation();
  const id = (name: string) => (first ? name : undefined);
  return (
    <div className="main" hidden={!first}>
      <div className="path-bar">
        <Tool icon="arrow-up" label={t('window.up')} does="up" id={id('up')} className="up" />
        <div className="path" id={id('path')} />
        <Tool icon="cut" label={t('arke:menu.cut')} keys="Ctrl+X" does="cut" className="roomy" />
        <Tool icon="copy" label={t('arke:menu.copy')} keys="Ctrl+C" does="copy" className="roomy" />
        <Tool icon="paste" label={t('arke:menu.paste')} keys="Ctrl+V" does="paste" />
        <Tool icon="rename" label={t('arke:menu.rename')} keys="F2" does="rename" id={id('rename')} className="edit" />
        <Tool
          icon="trash"
          label={t('arke:menu.delete')}
          keys="Delete"
          does="delete"
          id={id('delete')}
          className="edit"
        />
        <hr className="roomy" />
        <Tool icon="sort" label={t('arke:settings.sort_by')} does="sort" className="roomy" />
        <Tool icon="view-list" label={t('arke:menu.view')} does="view" className="edit" />
        <Tool icon="preview" label={t('window.previewPane')} id={id('preview-toggle')} className="preview-toggle on" />
        <Tool icon="split" label={t('arke:ctx.split_on')} does="split" className="divide" />
      </div>
      <div className="bin-bar" hidden>
        <button type="button" data-do="restore-all">
          <Icon name="restore" />
          {t('arke:recycle.restore_all')}
        </button>
        <button type="button" data-do="empty-bin">
          <Icon name="trash" />
          {t('arke:recycle.empty_bin')}
        </button>
      </div>
      <div className="columns" id={id('columns')} />
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the arrow keys move through the list */}
      <div className="list" id={id('list')} tabIndex={0}>
        <div className="rows" id={id('rows')} />
      </div>
      <div className="status" id={id('status')} />
    </div>
  );
}

function Sidebar() {
  const { t } = useTranslation();
  return (
    <div className="side">
      <div className="side-top">
        <button type="button" className="nav-row heading" data-place="home">
          <Icon name="kf-home" />
          <span>{t('arke:home.title')}</span>
        </button>
        <div className="nav-row heading">
          <Icon name="pin" />
          <span>{t('arke:sidebar.favorites')}</span>
        </div>
        <div className="favorites" id="favorites" />
        <div className="nav-row heading">
          <Icon name="drive" />
          <span>{t('arke:sidebar.this_pc')}</span>
        </div>
        <button type="button" className="nav-row branch" data-place="user">
          <Icon name="chevron-right" />
          <Art svg={placeIcon('user', 16)} />
          <span>{t('arke:place.profile')}</span>
        </button>
        <button type="button" className="nav-row branch disk" data-place="drive">
          <Icon name="chevron-right" />
          <Art svg={placeIcon('drive', 16)} />
          <span>{t('arke:drive.local')}</span>
          <small>296 GB</small>
        </button>
        <button type="button" className="nav-row heading" data-place="network">
          <Icon name="globe" />
          <span>{t('arke:sidebar.network')}</span>
        </button>
        <div className="separator" />
        <div className="tabs-head">
          <button type="button" className="nav-row heading" id="workspace" aria-haspopup="menu">
            {t('window.workspaces.work')}
          </button>
          <Tool icon="plus" label={t('arke:sidebar.new_tab')} id="new-tab" />
        </div>
        <div id="tabs" />
      </div>
      <div className="side-foot">
        <Tool icon="settings" label={t('arke:settings.title')} does="settings" />
        <div id="workspaces" />
        <Tool icon="shelf" label={t('arke:shelf.title')} does="shelf" id="shelf" />
        <button
          type="button"
          className="tool"
          data-place="bin"
          aria-label={t('arke:recycle.title')}
          title={t('arke:recycle.title')}
        >
          <Icon name="trash" />
        </button>
      </div>
    </div>
  );
}

/** What the preview and Quick Look show of a file. Filled in by preview.ts. */
function FileCard() {
  const { t } = useTranslation();
  return (
    <>
      <div className="picture">
        <canvas />
        <div className="large-icon" hidden />
      </div>
      <div className="preview-name" />
      <h2>{t('window.info')}</h2>
      <dl />
    </>
  );
}

/** The markup of the first screen's Arke and of what opens over it. explorer.ts and actions.ts do the rest. */
export function ArkeWindow() {
  const { t } = useTranslation();
  return (
    <>
      <div className="window arke" id="window" role="application" aria-label={t('window.label')}>
        <div className="title-bar">
          <img className="logo" src={logo} alt="" />
          <Tool icon="arrow-left" label={t('window.back')} id="back" />
          <Tool icon="arrow-right" label={t('window.forward')} id="forward" />
          <Tool icon="refresh" label={t('arke:cmd.refresh')} id="refresh" />
          <Tool icon="sidebar" label={t('arke:cmd.toggle_sidebar')} id="side-toggle" />
          <label className="search">
            <Icon name="search" />
            <input id="search" spellCheck={false} autoComplete="off" aria-label={t('window.search')} />
          </label>
          {(['min', 'max', 'close'] as const).map((area) => (
            <button
              key={area}
              type="button"
              className="tool"
              data-caption={area}
              aria-label={t(`arke:window.${{ min: 'minimize', max: 'maximize', close: 'close' }[area]}`)}
            >
              <Icon name={`win-${area}`} />
            </button>
          ))}
        </div>
        <Sidebar />
        <Folder first />
        <Folder first={false} />
        <div className="preview">
          <FileCard />
        </div>
      </div>

      <div id="look" hidden>
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- <dialog> would take the keys from the list */}
        <div className="card" role="dialog" aria-label={t('arke:cmd.quick_look')}>
          <FileCard />
          <button type="button" className="tool" aria-label={t('arke:window.close')}>
            <Icon name="close" />
          </button>
        </div>
      </div>
      <div id="menu" hidden />
      <div id="ghost" hidden />
    </>
  );
}
