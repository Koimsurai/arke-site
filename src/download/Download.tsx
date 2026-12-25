import { Link } from '@tanstack/react-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Backdrop, EYE } from '@/bow/backdrop';
import { lengthDownTo, lengthToButton } from '@/bow/course';
import { Icon } from '@/components/Icon';
import { eyePath } from '@/home/geometry';
import { seconds } from '@/home/sky';
import { useLocale } from '@/i18n/locale-context';
import { DOWNLOADS, LINKS, RELEASE } from '@/lib/release';
import './download.css';

const BUTTON = { width: 2 * (EYE.half + EYE.tip), height: 84 };
/** A straight piece of a very large circle, as eyePath() draws along one. */
const FLAT = { width: BUTTON.width, centreY: 100_000 + BUTTON.height / 2 };
const SHAPE = { ...EYE, angle: 0, radius: 100_000 };
const FILL = eyePath(FLAT, SHAPE, 4);

/** Pixels per second: how fast the bow arrives, and the light that runs along it after a click. */
const ARRIVAL = 1500;
const RUSH = 1700;
/** How far up the bow that light starts, and how far from the button the bow waits until this screen is in view. */
const RUN_UP = 1100;
const WAIT = 350;
/** Its end is soft and bright, so it stays this far below the view while the visitor scrolls. */
const AHEAD = 400;

const OTHERS = ['portable', 'setupArm', 'portableArm'] as const;
const SCOOP = 'scoop bucket add arke https://github.com/Koimsurai/scoop-bucket\nscoop install arke/arke';
const LINUX = `curl -fsSL ${DOWNLOADS.linux} | sh`;

/** Something to run in a terminal, with what it is for in front of it. */
function Command({ text, children }: { text: string; children: ReactNode }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
  };

  return (
    <div>
      <b>{children}</b>
      <pre>
        <code>{text}</code>
      </pre>
      <button type="button" onClick={() => void copy()}>
        <Icon name="copy" />
        <span aria-live="polite">{t(copied ? 'download.copied' : 'menu.copy')}</span>
      </button>
    </div>
  );
}

/** The last screen. The bow comes to an end here, and there is a button at it. */
export function Download() {
  const { t } = useTranslation();
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const clickedRef = useRef(-1e6);
  const hoverRef = useRef(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const life = new AbortController();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let arrived = false;
    let grown = 0;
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
        // It comes down with the scrolling, and goes on by itself when the button is in view.
        arrived ||= section.getBoundingClientRect().top < innerHeight * 0.6;
        const inView = Math.min(end - WAIT, lengthDownTo(points, scrollY + innerHeight + AHEAD));
        grown = Math.max(grown + (arrived ? elapsed * ARRIVAL : 0), inView);
        const pulse = reduced ? -1e6 : end - RUN_UP + (now - clickedRef.current) * RUSH;
        return { open: 0, grown: reduced ? 1e6 : grown, pulse, gain: 1 + 0.45 * bright };
      },
    });
    return () => life.abort();
  }, []);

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
          <defs>
            <linearGradient id="bow-light" x2="0" y2="1">
              {[0, 0.3, 0.5, 0.72, 1].map((offset) => (
                <stop key={offset} offset={offset} />
              ))}
            </linearGradient>
            <filter id="bow-soft" x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>
            <clipPath id="bow-inside">
              <path d={FILL} />
            </clipPath>
          </defs>
          <path className="fill" d={FILL} />
          {/* The bow shines on its edge. */}
          <g clipPath="url(#bow-inside)">
            <path className="light" d={FILL} />
          </g>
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
        <div className="get-commands">
          <Command text={SCOOP}>Scoop</Command>
          <Command text={LINUX}>
            <Link to="/$locale/docs/{-$page}" params={{ locale, page: 'linux' }}>
              {t('download.linux')}
            </Link>
          </Command>
        </div>
      </div>
      <p className="get-note">{t('download.signature')}</p>
      <p className="get-note">
        {t('download.official')} <a href={LINKS.fakes}>{t('download.why')}</a>
      </p>

      <footer>
        <Link to="/$locale/docs/{-$page}" params={{ locale }}>
          {t('nav.docs')}
        </Link>
        <Link to="/$locale/changelog" params={{ locale }}>
          {t('nav.changelog')}
        </Link>
        <a href={LINKS.repository}>GitHub</a>
        <a href={LINKS.discussions}>{t('nav.discussions')}</a>
        <a href={LINKS.license}>AGPL-3.0</a>
      </footer>
    </section>
  );
}
