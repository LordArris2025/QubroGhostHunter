import type { Note } from '../game/notes';

/**
 * A plain overlay for reading a note: warm paper and ink, not the phone's look (two UI voices).
 * The styled handwritten version, with a handwriting font, comes in task 19.
 */
export interface NoteOverlay {
  show(note: Pick<Note, 'title' | 'text'>): void;
  hide(): void;
  readonly isOpen: boolean;
}

export function createNoteOverlay(parent: HTMLElement, onClose: () => void): NoteOverlay {
  const root = document.createElement('div');
  root.style.cssText =
    'position:absolute;inset:0;display:none;align-items:center;justify-content:center;' +
    'background:rgba(5,7,13,0.78);cursor:pointer;';
  const paper = document.createElement('div');
  paper.style.cssText =
    'max-width:30em;margin:24px;padding:34px 38px;background:#e8d7ae;color:#2b2113;' +
    'transform:rotate(-1.2deg);box-shadow:0 8px 30px #000;' +
    "font:20px/1.55 'Segoe Script','Bradley Hand','Brush Script MT','Comic Sans MS',cursive;" +
    'background-image:radial-gradient(circle at 82% 88%,rgba(120,84,40,0.28),transparent 30%),' +
    'radial-gradient(circle at 12% 14%,rgba(120,84,40,0.16),transparent 24%);';
  const title = document.createElement('div');
  title.style.cssText = 'font-size:24px;margin-bottom:14px;';
  const body = document.createElement('div');
  const hint = document.createElement('div');
  hint.textContent = 'Click to put the note down.';
  hint.style.cssText = 'margin-top:18px;font-size:14px;color:#6b5a3a;text-align:right;';
  paper.append(title, body, hint);
  root.appendChild(paper);
  parent.appendChild(root);
  let open = false;
  root.addEventListener('click', onClose);
  return {
    get isOpen() {
      return open;
    },
    show(note) {
      title.textContent = note.title;
      body.textContent = note.text;
      root.style.display = 'flex';
      open = true;
    },
    hide() {
      root.style.display = 'none';
      open = false;
    },
  };
}
