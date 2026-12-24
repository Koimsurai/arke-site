import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import logo from '@/assets/arke/logo.svg?url';
import { Icon } from '@/components/Icon';
import { LanguageMenu } from '@/components/LanguageMenu';
import { Mark } from '@/components/Mark';
import { StarLink } from '@/components/StarLink';
import { useLocale } from '@/i18n/locale-context';
import { DOWNLOADS, LINKS, RELEASE } from '@/lib/release';
import { stageNow } from '@/stage/current';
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

      <svg id="orbit">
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
      <h1 id="title">{t('hero.title')}</h1>

      <div className="window" id="window" role="application" aria-label={t('window.label')}>
        <div className="title-bar">
          <img className="logo" src={logo} alt="" />
          <button type="button" className="tool" id="back" disabled aria-label={t('window.back')}>
            <Icon name="arrow-left" />
          </button>
          <button type="button" className="tool" id="forward" disabled aria-label={t('window.forward')}>
            <Icon name="arrow-right" />
          </button>
          <label className="search">
            <Icon name="search" />
            <input id="search" spellCheck={false} autoComplete="off" aria-label={t('window.search')} />
          </label>
          {['win-min', 'win-max', 'win-close'].map((name) => (
            <span key={name} className="tool" aria-hidden="true">
              <Icon name={name} />
            </span>
          ))}
        </div>

        <div className="side">
          <div className="nav-row heading">
            <Icon name="pin" />
            <span>{t('window.favorites')}</span>
          </div>
          <div className="favorites" id="favorites" />
          <div className="separator" />
          <button type="button" className="nav-row heading" id="workspace" aria-haspopup="menu">
            {t('window.workspaces.work')}
          </button>
          <div id="tabs" />
          <div className="side-foot">
            <span className="tool" aria-hidden="true">
              <Icon name="settings" />
            </span>
            <div id="workspaces" />
            <span className="tool" aria-hidden="true">
              <Icon name="shelf" />
            </span>
            <span className="tool" aria-hidden="true">
              <Icon name="trash" />
            </span>
          </div>
        </div>

        <div className="main">
          <div className="path-bar">
            <button type="button" className="tool" id="up" disabled aria-label={t('window.up')} title={t('window.up')}>
              <Icon name="arrow-up" />
            </button>
            <div className="path" id="path" />
            <button
              type="button"
              className="tool"
              id="rename"
              aria-label={t('window.rename')}
              title={t('window.renameTip')}
            >
              <Icon name="rename" />
            </button>
            <button
              type="button"
              className="tool"
              id="delete"
              aria-label={t('window.delete')}
              title={t('window.deleteTip')}
            >
              <Icon name="trash" />
            </button>
            <hr />
            <button
              type="button"
              className="tool on"
              id="preview-toggle"
              aria-label={t('window.previewPane')}
              title={t('window.previewPane')}
            >
              <Icon name="preview" />
            </button>
          </div>
          <div className="columns" id="columns" />
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the arrow keys move through the list */}
          <div className="list" id="list" tabIndex={0}>
            <div id="rows" />
          </div>
          <div className="status" id="status" />
        </div>

        <div className="preview">
          <div className="picture">
            <canvas id="picture" />
            <div id="large-icon" hidden />
          </div>
          <div className="preview-name">
            <span id="preview-icon" />
            <b id="preview-name" />
          </div>
          <h2>{t('window.info')}</h2>
          <dl id="details" />
        </div>
      </div>

      <div id="menu" hidden />
    </section>
  );
}
