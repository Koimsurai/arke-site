import { find, type Listen } from './dom';
import { escapeHtml } from './format';
import { lineIcon } from './icons';

export interface MenuItem {
  label: string;
  /** SVG, or the name of one of Arke's line icons. */
  icon?: string;
  keys?: string;
  /** Marked with a tick. */
  on?: boolean;
  disabled?: boolean;
  run?: () => void;
  /** Opens beside the item. */
  items?: MenuEntry[];
  /** A small button at the end of the row. */
  extra?: { label: string; run: () => void };
}
export type MenuEntry = MenuItem | 'line' | { icons: MenuItem[] } | { note: string };

interface Setup {
  hero: HTMLElement;
  listen: Listen;
  /** Something was chosen, or the menu was left with a key. */
  onLeave: () => void;
}

const art = (icon = '') => (icon.startsWith('<') ? icon : icon ? lineIcon(icon) : '<i></i>');

/**
 * The menus of the window, laid out like Arke's: for files the everyday commands are a row of icons at the top. The
 * lists that open at a button look the same.
 */
export class ContextMenu {
  private readonly element: HTMLElement;
  /** The button the menu was opened with; pressing it again closes it. */
  private opener: HTMLElement | null = null;
  /** The items of the open menus, by the numbers on their buttons. */
  private items: MenuItem[] = [];

  constructor(private readonly setup: Setup) {
    const { hero, listen } = setup;
    this.element = find(hero, '#menu');
    listen(this.element, 'contextmenu', (e) => e.preventDefault());
    listen<MouseEvent>(this.element, 'click', (e) => {
      const button = (e.target as Element).closest('button');
      const item = this.itemOf(button);
      if (!button || !item) return;
      if (item.items) this.openSub(button, item.items);
      else {
        const run = 'extra' in button.dataset ? item.extra?.run : item.run;
        this.leave();
        run?.();
      }
    });
    listen<MouseEvent>(this.element, 'mouseover', (e) => {
      const button = (e.target as Element).closest('button');
      const item = this.itemOf(button);
      if (!button || !item || button.closest('.sub')) return;
      if (item.items) this.openSub(button, item.items);
      else this.closeSub();
    });
    listen<KeyboardEvent>(this.element, 'keydown', (e) => this.key(e));
    listen<PointerEvent>(
      window,
      'pointerdown',
      (e) => {
        const at = e.target as Node;
        if (!this.element.contains(at) && !this.opener?.contains(at)) this.close();
      },
      { capture: true },
    );
  }

  private itemOf(button: HTMLElement | null): MenuItem | undefined {
    return button?.dataset.item === undefined ? undefined : this.items[Number(button.dataset.item)];
  }

  close() {
    this.element.hidden = true;
    this.element.replaceChildren();
    this.opener = null;
  }

  /** Closes it and gives the keys back, which would be lost together with the button that has the focus. */
  private leave() {
    this.close();
    this.setup.onLeave();
  }

  /** Opens at this point of the view. */
  openAt(x: number, y: number, entries: MenuEntry[]) {
    this.items = [];
    this.opener = null;
    this.element.hidden = false;
    this.element.innerHTML = `<div class="menu" role="menu">${this.html(entries)}</div>`;
    this.place(this.element.children[0] as HTMLElement, x, y);
    this.buttons().at(0)?.focus({ preventScroll: true });
  }

  /** Opens at a button, below or above it, and closes when that is pressed again. */
  openBy(button: HTMLElement, entries: MenuEntry[], above = false) {
    if (this.opener === button) {
      this.close();
      return;
    }
    const { left, top, bottom } = button.getBoundingClientRect();
    this.openAt(left, bottom + 4, entries);
    const menu = this.element.children[0] as HTMLElement;
    if (above) this.place(menu, left, top - 6 - menu.offsetHeight);
    this.opener = button;
  }

  private place(menu: HTMLElement, x: number, y: number) {
    const hero = this.setup.hero.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(x - hero.left, hero.width - menu.offsetWidth - 8))}px`;
    menu.style.top = `${Math.max(8, Math.min(y - hero.top, hero.height - menu.offsetHeight - 8))}px`;
  }

  private openSub(button: HTMLElement, entries: MenuEntry[]) {
    if (button.classList.contains('open')) return;
    this.closeSub();
    button.classList.add('open');
    button.setAttribute('aria-expanded', 'true');
    this.element.insertAdjacentHTML('beforeend', `<div class="menu sub" role="menu">${this.html(entries)}</div>`);
    const sub = this.element.children[1] as HTMLElement;
    const { left, right, top } = button.getBoundingClientRect();
    const fits = right + sub.offsetWidth + 8 < this.setup.hero.getBoundingClientRect().right;
    this.place(sub, fits ? right + 3 : left - sub.offsetWidth - 3, top - 6);
  }

  private closeSub() {
    this.element.querySelector('.sub')?.remove();
    const open = this.element.querySelector('.open');
    open?.classList.remove('open');
    open?.setAttribute('aria-expanded', 'false');
  }

  private html(entries: MenuEntry[]): string {
    return entries
      .map((entry) => {
        if (entry === 'line') return '<hr>';
        if ('note' in entry) return `<p>${escapeHtml(entry.note)}</p>`;
        if ('icons' in entry)
          return `<div class="icons">${entry.icons.map((item) => this.button(item)).join('')}</div>`;
        return this.button(entry);
      })
      .join('');
  }

  private button(item: MenuItem): string {
    const { label, icon, keys, on, disabled, items, extra } = item;
    const at = this.items.push(item) - 1;
    const role = on === undefined ? 'menuitem' : `menuitemcheckbox" aria-checked="${on}`;
    const end = `${keys ? `<em>${keys}</em>` : ''}${on ? lineIcon('check') : ''}${items ? `<em>${lineIcon('chevron-right')}</em>` : ''}`;
    const more = items ? ' aria-haspopup="menu" aria-expanded="false"' : '';
    const button = `<button data-item="${at}" role="${role}"${disabled ? ' disabled' : ''}${more}>${art(icon)}<span>${escapeHtml(label)}</span>${end}</button>`;
    return extra
      ? `<div class="with-extra">${button}<button data-item="${at}" data-extra role="menuitem" aria-label="${escapeHtml(extra.label)}">${lineIcon('close')}</button></div>`
      : button;
  }

  /** The buttons of the menu that has the focus. */
  private buttons(): HTMLButtonElement[] {
    const menu = document.activeElement?.closest('#menu .menu') ?? this.element.children[0];
    return [...menu.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
  }

  private key(e: KeyboardEvent) {
    e.stopPropagation();
    const { activeElement } = document;
    const inSub = activeElement?.closest('.sub');
    const button = activeElement instanceof HTMLButtonElement ? activeElement : null;
    const items = this.itemOf(button)?.items;
    if (e.key === 'Escape' || (inSub && e.key === 'ArrowLeft')) {
      e.preventDefault();
      if (inSub) {
        const parent = this.element.querySelector<HTMLElement>('.open');
        this.closeSub();
        parent?.focus({ preventScroll: true });
        return;
      }
      this.leave();
      return;
    }
    // From the list, the browser goes on to what comes next.
    if (e.key === 'Tab') {
      this.leave();
      return;
    }
    if (button && items && ['ArrowRight', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      this.openSub(button, items);
      this.element.querySelector<HTMLElement>('.sub button:not(:disabled)')?.focus({ preventScroll: true });
      return;
    }
    const steps: Record<string, number | undefined> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    const step = steps[e.key];
    if (!step) return;
    e.preventDefault();
    const buttons = this.buttons();
    const now = buttons.findIndex((item) => item === activeElement);
    buttons[(now + step + buttons.length) % buttons.length].focus();
  }
}
