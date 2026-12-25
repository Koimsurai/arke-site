import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { spectrumAt } from '@/lib/spectrum';
import { GROUPS, isModifier, KEY_OF_CODE, MODIFIERS, ROWS, SHORTCUT_OF, comboOf, type Modifier } from './shortcuts';

/** Combinations to choose from without a keyboard. */
const LAYERS: readonly (readonly Modifier[])[] = [[], ['Ctrl'], ['Ctrl', 'Shift'], ['Shift'], ['Alt']];

/** The keyboard is this many ordinary keys wide. */
const WIDTH = 16;

const SYMBOLS = new Map([
  ['Up', '↑'],
  ['Down', '↓'],
  ['Left', '←'],
  ['Right', '→'],
  ['PageUp', 'PgUp'],
  ['PageDown', 'PgDn'],
]);

function Combo({ keys }: { keys: string }) {
  const { t } = useTranslation('docs');
  return (
    <span className="combo">
      {keys.split('+').map((name) => (
        <kbd key={name}>{name === 'Space' ? t('keyboard.space') : (SYMBOLS.get(name) ?? name)}</kbd>
      ))}
    </span>
  );
}

const heldIn = (event: KeyboardEvent): Modifier[] =>
  MODIFIERS.filter(
    (modifier) => ({ Ctrl: event.ctrlKey || event.metaKey, Shift: event.shiftKey, Alt: event.altKey })[modifier],
  );

/** About how wide a text is, in its own font size, so that the word on a key can be as large as the key allows. */
const widthOf = (text: string): number =>
  text.split('').reduce((sum, letter) => {
    if (/[\u3000-\u9fff\uac00-\ud7af]/.test(letter)) return sum + 1;
    if (/[fijlrtI.,' ]/.test(letter)) return sum + 0.33;
    return sum + (/[mwMWжмфшщюыЖМФШЩЮЫ]/.test(letter) ? 0.84 : 0.57);
  }, 0);

/** A keyboard that shows what every key does in Arke, with the keys the visitor holds down. */
export function Keyboard() {
  const { t } = useTranslation('docs');
  const boardRef = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useState<readonly Modifier[]>(['Ctrl']);
  const [pressed, setPressed] = useState<readonly Modifier[]>([]);
  const [key, setKey] = useState<string | null>(null);
  /** Whether the visitor has changed something, and the light goes over the keys. */
  const [lively, setLively] = useState(false);

  useEffect(() => {
    const life = new AbortController();
    const { signal } = life;
    const follow = (event: KeyboardEvent) => {
      // Someone who clicked the keyboard wants to try keys; for all others the browser's shortcuts go on working.
      const trying = boardRef.current?.contains(document.activeElement);
      const id = KEY_OF_CODE.get(event.code);
      const held = heldIn(event);
      setPressed(held);
      if (held.length) setLively(true);
      if (!id || isModifier(id)) {
        if (trying && id === 'Alt') event.preventDefault();
        return;
      }
      if (event.type === 'keyup') {
        setKey(null);
        return;
      }
      if (trying && id !== 'Tab' && SHORTCUT_OF.has(comboOf(new Set(held), id))) event.preventDefault();
      if (trying || held.length) setKey(id);
    };
    addEventListener('keydown', follow, { signal });
    addEventListener('keyup', follow, { signal });
    addEventListener(
      'blur',
      () => {
        setPressed([]);
        setKey(null);
      },
      { signal },
    );
    return () => life.abort();
  }, []);

  const held = new Set(pressed.length ? pressed : chosen);
  const combo = key && comboOf(held, key);
  const shortcut = combo ? SHORTCUT_OF.get(combo) : undefined;

  return (
    <>
      <div className={lively ? 'keyboard lively' : 'keyboard'}>
        <div className="layers">
          {LAYERS.map((layer) => (
            <button
              key={layer.join('+')}
              type="button"
              aria-pressed={layer.length === held.size && layer.every((modifier) => held.has(modifier))}
              onClick={() => {
                setChosen(layer);
                setLively(true);
              }}
            >
              {layer.join('+') || t('keyboard.alone')}
            </button>
          ))}
        </div>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- it takes keys while it has the focus */}
        <div className="board" ref={boardRef} tabIndex={0} role="application" aria-label={t('keyboard.label')}>
          {ROWS.map((row) => {
            let left = 0;
            return (
              <div key={row[0].code}>
                {row.map(({ id, code, width, cap = id }) => {
                  const middle = (left + width / 2) / WIDTH;
                  left += width;
                  const does = isModifier(id) ? undefined : SHORTCUT_OF.get(comboOf(held, id));
                  const word = does && t(`shortcuts.${does}.short`);
                  const down = isModifier(id) ? held.has(id) : key === id;
                  const style = {
                    '--width': width,
                    '--word': word ? widthOf(word) : 1,
                    '--light': spectrumAt(middle),
                    '--at': middle,
                  } as CSSProperties;
                  return (
                    <span
                      key={code}
                      className={`key${does ? ' used' : ''}${down ? ' down' : ''}`}
                      style={style}
                      onPointerEnter={() => setKey(isModifier(id) ? null : id)}
                      // A tap also ends with this, and should go on showing its key.
                      onPointerLeave={(event) => event.pointerType === 'mouse' && setKey(null)}
                    >
                      <b>{cap}</b>
                      {word && <small>{word}</small>}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
        <p className="board-says">
          {combo ? (
            <>
              <Combo keys={combo} />
              {shortcut ? <span>{t(`shortcuts.${shortcut}.full`)}</span> : <i>{t('keyboard.nothing')}</i>}
            </>
          ) : (
            <i>{t('keyboard.hint')}</i>
          )}
        </p>
      </div>

      <h2 id="shortcuts">{t('keyboard.all')}</h2>
      <div className="shortcuts">
        {GROUPS.map(({ group, shortcuts }) => (
          <section key={group}>
            <h3>{t(`keyboard.groups.${group}`)}</h3>
            <dl>
              {shortcuts.map(({ id, keys }) => (
                <div key={id}>
                  <dt>
                    <Combo keys={keys[0]} />
                    {keys.length === 2 && (
                      <>
                        <i>{t('keyboard.or')}</i>
                        <Combo keys={keys[1]} />
                      </>
                    )}
                    {/* A row of keys: only the last key of the last one is new. */}
                    {keys.length > 2 && (
                      <>
                        <i>{t('keyboard.to')}</i>
                        <Combo keys={keys[keys.length - 1].split('+').slice(-1)[0]} />
                      </>
                    )}
                  </dt>
                  <dd>{t(`shortcuts.${id}.full`)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
