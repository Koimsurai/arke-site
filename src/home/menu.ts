import type { TFunction } from 'i18next';
import { find, type Listen } from './dom';
import type { WorkspaceRow } from './explorer';
import { lineIcon } from './icons';
import type { WorkspaceId } from './workspaces';

export type Command = 'rename' | 'delete' | 'open' | 'selectAll' | 'undo';

interface Setup {
  hero: HTMLElement;
  t: TFunction;
  listen: Listen;
  run: (command: Command) => void;
  openWorkspace: (id: WorkspaceId) => void;
  onEscape: () => void;
}

/**
 * The right-click menu, laid out like Arke's: the everyday commands are a row of icons at the top. The list of
 * workspaces looks the same and opens at its button.
 */
export class ContextMenu {
  private readonly element: HTMLElement;
  /** The button the list was opened with; pressing it again closes the list. */
  private opener: HTMLElement | null = null;

  constructor(private readonly setup: Setup) {
    const { hero, listen } = setup;
    this.element = find(hero, '#menu');
    listen(this.element, 'contextmenu', (e) => e.preventDefault());
    listen<MouseEvent>(this.element, 'click', (e) => {
      const { command, workspace } = (e.target as Element).closest('button')?.dataset ?? {};
      if (!command && !workspace) return;
      this.close();
      if (workspace) setup.openWorkspace(workspace as WorkspaceId);
      else setup.run(command as Command);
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

  close() {
    this.element.hidden = true;
    this.opener = null;
  }

  openWorkspaces(button: HTMLElement, above: boolean, rows: WorkspaceRow[]) {
    if (this.opener === button) {
      this.close();
      return;
    }
    const { left, top, bottom } = button.getBoundingClientRect();
    const html = rows
      .map(
        ({ id, name, icon, tabs, now }) =>
          `<button data-workspace="${id}">${icon}<span>${name}</span><em>${tabs}</em>${now ? lineIcon('check') : '<i></i>'}</button>`,
      )
      .join('');
    this.show(left, above ? top - 6 : bottom + 4, html, above);
    this.opener = button;
  }

  /** The menu for what is selected. `canChange` is false in folders that are only there to look at. */
  openForFiles(e: MouseEvent, single: boolean, canChange: boolean) {
    this.show(
      e.clientX,
      e.clientY,
      `<div class="icons">${this.item(null, 'cut', 'cut')}${this.item(null, 'copy', 'copy')}${this.item('rename', 'rename', 'rename', '', single)}${this.item('delete', 'delete', 'trash', '', canChange)}</div><hr>${this.item('open', 'open', 'open', 'Enter', single)}`,
    );
  }

  openForFolder(e: MouseEvent, canUndo: boolean) {
    this.show(
      e.clientX,
      e.clientY,
      this.item('selectAll', 'selectAll', null, 'Ctrl+A') + this.item('undo', 'undo', 'undo', 'Ctrl+Z', canUndo),
    );
  }

  private item(command: Command | null, label: string, icon: string | null, keys = '', enabled = command !== null) {
    return `<button data-command="${command ?? ''}"${enabled ? '' : ' disabled'}>${icon ? lineIcon(icon) : '<i></i>'}<span>${this.setup.t(`menu.${label}`)}</span>${keys && `<em>${keys}</em>`}</button>`;
  }

  /** Opens at this point of the view, below it unless it should be `above`. */
  private show(x: number, y: number, html: string, above = false) {
    const { element } = this;
    const hero = this.setup.hero.getBoundingClientRect();
    this.opener = null;
    element.innerHTML = html;
    element.hidden = false;
    const top = y - hero.top - (above ? element.offsetHeight : 0);
    element.style.left = `${Math.min(x - hero.left, hero.width - element.offsetWidth - 8)}px`;
    element.style.top = `${Math.min(top, hero.height - element.offsetHeight - 8)}px`;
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
