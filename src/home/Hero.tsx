import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageMenu } from '@/components/LanguageMenu';
import { Mark } from '@/components/Mark';
import { StarLink } from '@/components/StarLink';
import { useLocale } from '@/i18n/locale-context';
import { DOWNLOADS, LINKS, RELEASE } from '@/lib/release';
import { stageNow } from '@/stage/current';
import { ArkeWindow } from './ArkeWindow';
import { startHero } from './scene';
import './hero.css';

/** The outline of a button on the line: rim, fill, three engraved lines. The paths are set in orbit.ts. */
function EyeShape() {
  return (
    <>
      <path className="rim" />
      <path className="fill" />
      <path className="engraved" />
      <path className="engraved" />
      <path className="engraved" />
    </>
  );
}

/** The markup only. Everything that moves is in scene.ts, so React never draws this again. */
export function Hero() {
  const { t } = useTranslation();
  const locale = useLocale();
  const heroRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!heroRef.current) return;
    stageNow()?.enterHome();
    return startHero(heroRef.current, t, locale);
  }, [t, locale]);

  return (
    <section className="hero" ref={heroRef}>
      <canvas id="sky" aria-hidden="true" />
      <div id="bow-dot" aria-hidden="true" />
      <div id="marker" aria-hidden="true" />
      {/* The same as in SiteHeader and in the same place, because that takes over further down. */}
      <nav>
        <Mark />
        <Link to="/$locale/docs/{-$page}" params={{ locale }}>
          {t('nav.docs')}
        </Link>
        <Link to="/$locale/changelog" params={{ locale }}>
          {t('nav.changelog')}
        </Link>
        <a href={DOWNLOADS.setup}>{t('nav.download')}</a>
        <StarLink />
        <LanguageMenu />
      </nav>

      {/* Chrome translates by putting HTML elements around the text, and inside an SVG nobody sees those. */}
      <svg id="orbit" className="notranslate">
        <defs>
          <path id="line-arc" />
          <path id="tagline-arc" />
          <path id="download-arc" />
          <path id="undo-arc" />
          <path id="hint-arc" />
        </defs>
        <path id="line" />
        <text id="tagline">
          <textPath href="#tagline-arc" startOffset="50%">
            <tspan dy=".34em">{t('hero.tagline')}</tspan>
          </textPath>
        </text>
        <a className="eye" id="download" href={LINKS.download}>
          <EyeShape />
          <text>
            <textPath href="#download-arc" startOffset="50%">
              <tspan dy=".34em">{t('hero.download')}</tspan>
            </textPath>
          </text>
        </a>
        <text id="version">
          <textPath href="#line-arc">
            <tspan dy=".34em">{`${RELEASE.version}　${RELEASE.size}`}</tspan>
          </textPath>
        </text>
        <text id="hint">
          <textPath href="#hint-arc" startOffset="50%">
            {t('hero.hint')}
          </textPath>
        </text>
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- there is no button element inside an SVG */}
        <g className="eye" id="undo" role="button" tabIndex={0} aria-label={t('hero.undo')}>
          <EyeShape />
          <text>
            <textPath href="#undo-arc" startOffset="50%">
              <tspan dy=".34em">{t('hero.undo')}</tspan>
              <tspan className="keys" dx="9">
                Ctrl+Z
              </tspan>
            </textPath>
          </text>
        </g>
      </svg>
      <h1 id="title" translate="no">
        {t('hero.title')}
      </h1>

      <ArkeWindow />
    </section>
  );
}
