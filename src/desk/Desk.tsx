import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Art, Crumbs, Sidebar, TitleBar, Tools } from '@/arke/Chrome';
import { Backdrop } from '@/bow/backdrop';
import { Icon } from '@/components/Icon';
import { find } from '@/home/dom';
import { counted, formatSize } from '@/home/format';
import { folderIcon, kindIcon } from '@/home/icons';
import { useLocale } from '@/i18n/locale-context';
import { canMerge, filesOf, lookedAt, PHOTOS, START, tabOf, type DeskFile, type FolderId } from './desk';
import { Hands, type Drag, type Trick } from './hands';
import { lightUrl, PHOTO_HEIGHT, PHOTO_SIZES, PHOTO_WIDTH, photoUrl, thumbnailUrl } from './photos';
import './desk.css';

const TRICKS: Trick[] = ['split', 'move', 'look'];
const TRICK_ICONS: Record<Trick, string> = { split: 'split', move: 'arrow-right', look: 'view-photos' };
/** What the bar over a folder has room for while there is only one. */
const EDIT_TOOLS = ['cut', 'copy', 'rename', 'trash', 'sort', 'view-photos', 'preview'];

/** The fourth screen: tabs, two panes and Quick Look, with six photos that all have the bow in the same place. */
export function Desk() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [desk, setDesk] = useState(START);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** The large photos load when the visitor is a screen away. */
  const [near, setNear] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const handsRef = useRef<Hands | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !ghostRef.current) return;
    const life = new AbortController();
    const { signal } = life;
    let looking = false;
    let open = 0;
    let drawnAt = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const backdrop = new Backdrop({
      section,
      window: find(section, '.desk-window'),
      signal,
      moment: (now) => {
        const elapsed = Math.min(0.1, now - drawnAt);
        drawnAt = now;
        const goal = looking ? 1 : 0;
        open = reduced ? goal : open + (goal - open) * (1 - Math.exp(-elapsed * 6));
        return { open, grown: 1e6, pulse: -1e6, gain: 1 };
      },
    });
    handsRef.current = new Hands({
      section,
      ghost: ghostRef.current,
      signal,
      onDrag: setDrag,
      onDesk: (next) => {
        looking = next.look;
        backdrop.redraw();
        setDesk(next);
      },
    });
    return () => life.abort();
  }, []);

  useEffect(() => {
    const arrives = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: '100%',
    });
    if (sectionRef.current) arrives.observe(sectionRef.current);
    return () => arrives.disconnect();
  }, []);

  const nameOf = (file: DeskFile) => `${t(`desk.photos.${file.photo}`)}.webp`;
  const titleOf = (folder: FolderId) => t(`desk.folders.${folder}`);
  const active = tabOf(desk);
  const shown = lookedAt(desk);
  const files = filesOf(desk);
  const act = (action: Parameters<Hands['act']>[0]) => handsRef.current?.act(action);
  const cargo = drag?.cargo;
  const carriedTab = cargo && 'tab' in cargo ? desk.tabs.find((tab) => tab.id === cargo.tab) : undefined;
  const carried =
    cargo && 'files' in cargo
      ? Object.values(desk.files)
          .flat()
          .filter((f) => cargo.files.includes(f.id))
      : [];

  const statusOf = (folder: FolderId, selected: DeskFile[]) => {
    const all = t('window.items', counted(desk.files[folder].length, locale));
    if (!selected.length) return all;
    const bytes = selected.reduce((sum, { photo }) => sum + PHOTO_SIZES[photo], 0);
    return `${all}　　${t('window.selected', counted(selected.length, locale))}　${formatSize(bytes, locale)}`;
  };

  return (
    <section className={`desk${desk.look ? ' looking' : ''}${drag ? ' carrying' : ''}`} ref={sectionRef}>
      <canvas aria-hidden="true" />
      <h2>{t('desk.title')}</h2>
      <div className="desk-place">
        <div className="desk-window arke">
          <TitleBar search={t('window.searchIn', { folder: titleOf(active.panes[desk.pane] ?? active.panes[0]) })} />
          <Sidebar>
            <div className="desk-tabs">
              {desk.tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-tab={tab.id}
                  className={`desk-tab${tab === active ? ' on' : ''}${tab === carriedTab ? ' away' : ''}`}
                  onKeyDown={(e) => e.key === 'Enter' && act({ type: 'open', tab: tab.id })}
                >
                  {tab.panes.map((folder, half) => (
                    <span
                      // oxlint-disable-next-line @eslint-react/no-array-index-key -- both halves can be the same folder
                      key={half}
                      data-half={half}
                      data-drop={folder}
                      className={`${tab.panes.length > 1 && tab === active && half === desk.pane ? 'on' : ''}${cargo && drag.over === folder ? ' target' : ''}`}
                    >
                      <Art svg={folderIcon} />
                      <span>{titleOf(folder)}</span>
                    </span>
                  ))}
                </button>
              ))}
            </div>
          </Sidebar>

          <div className={`desk-main${active.panes.length > 1 ? ' split' : ''}`}>
            {active.panes.map((folder, pane) => {
              const mine = pane === desk.pane;
              const chosen = mine ? desk.files[folder].filter(({ id }) => desk.selected.includes(id)) : [];
              return (
                <div
                  // oxlint-disable-next-line @eslint-react/no-array-index-key -- both sides can show the same folder
                  key={pane}
                  data-pane={pane}
                  data-drop={folder}
                  className={`desk-pane${mine ? ' on' : ''}${cargo && drag.over === folder ? ' target' : ''}`}
                >
                  <div className="path-bar">
                    <Tools names={['arrow-up']} />
                    <Crumbs names={['D:', titleOf(folder)]} />
                    <Tools names={active.panes.length > 1 ? ['sort', 'view-photos'] : EDIT_TOOLS} />
                    <button
                      type="button"
                      className={`tool${active.panes.length > 1 ? ' on' : ''}`}
                      aria-label={t(active.panes.length > 1 ? 'desk.unsplit' : 'desk.split')}
                      title={t(active.panes.length > 1 ? 'desk.unsplit' : 'desk.split')}
                      onClick={() => {
                        act({ type: 'focus', pane });
                        act({ type: 'split' });
                      }}
                    >
                      <Icon name="split" />
                    </button>
                  </div>
                  <div
                    className="desk-files"
                    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a <select> cannot show photos
                    role="listbox"
                    tabIndex={0}
                    aria-multiselectable="true"
                    aria-label={titleOf(folder)}
                    onFocus={() => mine || act({ type: 'focus', pane })}
                  >
                    {desk.files[folder].map((file) => (
                      <div
                        key={file.id}
                        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the same
                        role="option"
                        data-file={file.id}
                        aria-selected={chosen.includes(file)}
                        className={carried.includes(file) ? 'away' : ''}
                      >
                        <img
                          src={thumbnailUrl(file.photo)}
                          alt=""
                          width="400"
                          height="225"
                          loading="lazy"
                          draggable={false}
                        />
                        <span>{nameOf(file)}</span>
                      </div>
                    ))}
                    {!desk.files[folder].length && <p>{t('desk.empty')}</p>}
                  </div>
                  <div className="desk-status">{statusOf(folder, chosen)}</div>
                </div>
              );
            })}
            {carriedTab && canMerge(desk, carriedTab.id) && (
              <div className={`desk-drop${drag?.over === 'split' ? ' target' : ''}`} data-drop="split">
                {t('desk.dropHere', { name: titleOf(carriedTab.panes[0]) })}
              </div>
            )}
          </div>
        </div>

        {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Esc does the same */}
        <div className="desk-dim" onClick={() => act({ type: 'look', open: false })} />
        <div className="look" inert={!desk.look}>
          {/* Where the photo is once the card has grown to its size: the bow is measured from it. */}
          <div className="look-frame" data-photo-frame />
          <div className="look-light" aria-hidden="true">
            {near &&
              PHOTOS.map((p) => <img key={p} src={lightUrl(p)} alt="" className={p === shown?.photo ? 'on' : ''} />)}
          </div>
          {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a <dialog> would hide the bow behind it */}
          <div className="look-card" role="dialog" aria-label={shown ? nameOf(shown) : t('desk.look')}>
            <div className="look-head">
              <Art svg={kindIcon('photo')} />
              <p>
                <b>{shown ? nameOf(shown) : ''}</b>
                <span>
                  {shown &&
                    `${t('kinds.photo')} · ${PHOTO_WIDTH} × ${PHOTO_HEIGHT} · ${formatSize(PHOTO_SIZES[shown.photo], locale)}`}
                </span>
              </p>
              <a href={shown && photoUrl(shown.photo)} target="_blank" rel="noreferrer">
                {t('menu.open')}
              </a>
              <button type="button" aria-label={t('speed.close')} onClick={() => act({ type: 'look', open: false })}>
                <Icon name="close" />
              </button>
            </div>
            <div className="look-stage">
              {near &&
                PHOTOS.map((p) => (
                  <img
                    key={p}
                    src={photoUrl(p)}
                    alt={p === shown?.photo ? t(`desk.photos.${p}`) : ''}
                    width={PHOTO_WIDTH}
                    height={PHOTO_HEIGHT}
                    className={p === shown?.photo ? 'on' : ''}
                    draggable={false}
                  />
                ))}
            </div>
            <div className="look-foot">
              <p>
                {['←', '→', '↑', '↓'].map((key) => (
                  <kbd key={key}>{key}</kbd>
                ))}
                {t('desk.step')}
              </p>
              <p>
                <kbd>Esc</kbd>
                {t('speed.close')}
              </p>
              <i />
              <button
                type="button"
                className="up"
                aria-label={t('desk.previous')}
                disabled={!shown || files[0] === shown}
                onClick={() => act({ type: 'step', by: -1 })}
              >
                <Icon name="chevron-right" />
              </button>
              <output>{shown ? `${files.indexOf(shown) + 1} / ${files.length}` : ''}</output>
              <button
                type="button"
                className="down"
                aria-label={t('desk.next')}
                disabled={!shown || files.at(-1) === shown}
                onClick={() => act({ type: 'step', by: 1 })}
              >
                <Icon name="chevron-right" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="desk-tricks tries">
        {TRICKS.map((trick) => (
          <button key={trick} type="button" onClick={() => void handsRef.current?.play([trick])}>
            <Icon name={TRICK_ICONS[trick]} />
            <b>{t(`desk.tricks.${trick}.how`)}</b>
            <span>{t(`desk.tricks.${trick}.what`)}</span>
          </button>
        ))}
      </div>
      <p className="desk-note">{t('desk.note')}</p>

      <div className="desk-ghost" ref={ghostRef} hidden={!drag} aria-hidden="true">
        {carriedTab ? (
          <div className="desk-tab on">
            <span>
              <Art svg={folderIcon} />
              <span>{titleOf(carriedTab.panes[0])}</span>
            </span>
          </div>
        ) : (
          <>
            {carried.length > 0 && <img src={thumbnailUrl(carried[0].photo)} alt="" />}
            {carried.length > 1 && <em>{carried.length}</em>}
            <p>
              {drag?.over && drag.over !== 'split'
                ? t(drag.copy ? 'desk.copyTo' : 'desk.moveTo', { name: titleOf(drag.over) })
                : t('desk.noTarget')}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
