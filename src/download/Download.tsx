import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Backdrop, EYE } from '@/bow/backdrop';
import { lengthToButton } from '@/bow/course';
import { Icon } from '@/components/Icon';
import { eyePath } from '@/home/geometry';
import { seconds } from '@/home/sky';
import { DOWNLOADS, LINKS, RELEASE } from '@/lib/release';
import './download.css';

const BUTTON = { width: 2 * (EYE.half + EYE.tip), height: 84 };
/** A straight piece of a very large circle, as eyePath() draws along one. */
const FLAT = { width: BUTTON.width, centreY: 100_000 + BUTTON.height / 2 };
const SHAPE = { ...EYE, angle: 0, radius: 100_000 };

/** Pixels per second: how fast the bow arrives, and the light that runs along it after a click. */
const ARRIVAL = 1500;
const RUSH = 1700;
/** How far up the bow that light starts. */
const RUN_UP = 1100;

const OTHERS = ['portable', 'setupArm', 'portableArm'] as const;
const SCOOP = ['scoop bucket add arke https://github.com/Koimsurai/scoop-bucket', 'scoop install arke/arke'];

/** The last screen. The bow comes to an end here, and there is a button at it. */
export function Download() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const clickedRef = useRef(-1e6);
  const hoverRef = useRef(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const life = new AbortController();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let arrivedAt: number | null = null;
    let drawnAt = 0;
    let bright = 0;
    // oxlint-disable-next-line no-new -- it draws until the signal ends it
    new Backdrop({
      section,
      signal: life.signal,
      moment: (now, points) => {
        const end = lengthToButton(points);
        const elapsed = Math.min(0.1, now - drawnAt);
        drawnAt = now;
        bright += ((hoverRef.current ? 1 : 0) - bright) * (1 - Math.exp(-elapsed * 9));
        // It starts to come down when a good part of the way to the button is in view.
        if (arrivedAt === null && section.getBoundingClientRect().top < innerHeight * 0.6) arrivedAt = now;
        const start = Math.max(0, end - 1500);
        const grown = arrivedAt === null ? start : start + (now - arrivedAt) * ARRIVAL;
        const pulse = reduced ? -1e6 : end - RUN_UP + (now - clickedRef.current) * RUSH;
        return { open: 0, grown: reduced ? 1e6 : grown, pulse, gain: 1 + 0.45 * bright };
      },
    });
    return () => life.abort();
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    await navigator.clipboard.writeText(SCOOP.join('\n'));
    setCopied(true);
  };

  return (
    <section className="get" ref={sectionRef}>
      <canvas aria-hidden="true" />
      <h2>Arke</h2>
      <p className="get-facts">
        {RELEASE.version} · {RELEASE.size} · {t('download.free')}
      </p>
      <a
        className="get-button"
        data-bow-end
        href={DOWNLOADS.setup}
        onPointerEnter={() => {
          hoverRef.current = true;
        }}
        onPointerLeave={() => {
          hoverRef.current = false;
        }}
        onClick={() => {
          clickedRef.current = seconds();
        }}
      >
        <svg viewBox={`0 0 ${BUTTON.width} ${BUTTON.height}`} aria-hidden="true">
          <path className="fill" d={eyePath(FLAT, SHAPE, 4)} />
          {[6.4, 8.8, 11.2].map((inset) => (
            <path key={inset} className="engraved" d={eyePath(FLAT, SHAPE, inset, true)} />
          ))}
        </svg>
        <span>{t('hero.download')}</span>
      </a>
      <p className="get-needs">{t('download.needs')}</p>

      <div className="get-others">
        <nav aria-label={t('download.others')}>
          {OTHERS.map((id) => (
            <a key={id} href={DOWNLOADS[id]}>
              <b>{t(`download.files.${id}.name`)}</b>
              <span>{t(`download.files.${id}.for`)}</span>
            </a>
          ))}
        </nav>
        <div className="get-scoop">
          <pre>
            <code>{SCOOP.join('\n')}</code>
          </pre>
          <button type="button" onClick={() => void copy()}>
            <Icon name="copy" />
            <span aria-live="polite">{t(copied ? 'download.copied' : 'menu.copy')}</span>
          </button>
        </div>
      </div>
      <p className="get-note">{t('download.signature')}</p>
      <p className="get-note">
        {t('download.official')} <a href={LINKS.fakes}>{t('download.why')}</a>
      </p>

      <footer>
        <a href={LINKS.docs}>{t('nav.docs')}</a>
        <a href={LINKS.changelog}>{t('nav.changelog')}</a>
        <a href={LINKS.repository}>GitHub</a>
        <a href={LINKS.license}>AGPL-3.0</a>
      </footer>
    </section>
  );
}
