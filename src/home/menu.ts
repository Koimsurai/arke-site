import type { TFunction } from 'i18next';
import { find, type Listen } from './dom';
import { lineIcon } from './icons';

export type Command = 'rename' | 'delete' | 'open' | 'selectAll' | 'undo';

interface Setup {
  hero: HTMLElement;
  t: TFunction;
  listen: Listen;
  run: (command: Command) => void;
  onEscape: () => void;
}

/** The right-click menu, laid out like Arke's: the everyday commands are a row of icons at the top. */
export class ContextMenu {
  private readonly element: HTMLElement;

  constructor(private readonly setup: Setup) {
    const { hero, listen } = setup;
    this.element = find(hero, '#menu');
    listen(this.element, 'contextmenu', (e) => e.preventDefault());
    listen<MouseEvent>(this.element, 'click', (e) => {
      const command = (e.target as Element).closest('button')?.dataset.command;
      if (!command) return;
      this.close();
      setup.run(command as Command);
    });
    listen<KeyboardEvent>(this.element, 'keydown', (e) => this.key(e));
    listen<PointerEvent>(
      window,
      'pointerdown',
      (e) => {
        if (!this.element.contains(e.target as Node)) this.close();
      },
      { capture: true },
    );
  }

  close() {
    this.element.hidden = true;
  }

  /** The menu for what is selected. `canChange` is false in folders that are only there to look at. */
  openForFiles(e: MouseEvent, single: boolean, canChange: boolean) {
    this.show(
      e,
      `<div class="icons">${this.item(null, 'cut', 'cut')}${this.item(null, 'copy', 'copy')}${this.item('rename', 'rename', 'rename', '', single)}${this.item('delete', 'delete', 'trash', '', canChange)}</div><hr>${this.item('open', 'open', 'open', 'Enter', single)}`,
    );
  }

  openForFolder(e: MouseEvent, canUndo: boolean) {
    this.show(
      e,
      this.item('selectAll', 'selectAll', null, 'Ctrl+A') + this.item('undo', 'undo', 'undo', 'Ctrl+Z', canUndo),
    );
  }

  private item(command: Command | null, label: string, icon: string | null, keys = '', enabled = command !== null) {
    return `<button data-command="${command ?? ''}"${enabled ? '' : ' disabled'}>${icon ? lineIcon(icon) : '<i></i>'}<span>${this.setup.t(`menu.${label}`)}</span>${keys && `<em>${keys}</em>`}</button>`;
  }

  private show(e: MouseEvent, html: string) {
    const { element } = this;
    const hero = this.setup.hero.getBoundingClientRect();
    element.innerHTML = html;
    element.hidden = false;
    element.style.left = `${Math.min(e.clientX - hero.left, hero.width - element.offsetWidth - 8)}px`;
    element.style.top = `${Math.min(e.clientY - hero.top, hero.height - element.offsetHeight - 8)}px`;
    this.items().at(0)?.focus({ preventScroll: true });
  }

  private items(): HTMLButtonElement[] {
    return [...this.element.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
  }

  private key(e: KeyboardEvent) {
    e.stopPropagation();
    if (e.key === 'Escape') {
      this.close();
      this.setup.onEscape();
      return;
    }
    const steps: Record<string, number | undefined> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    const step = steps[e.key];
    if (!step) return;
    e.preventDefault();
    const items = this.items();
    const now = items.findIndex((item) => item === document.activeElement);
    items[(now + step + items.length) % items.length].focus();
  }
}
