/**
 * The prompt line ("E: pick up iron nail", R17.6) and a short message line above it ("Locked. It
 * needs the attic key."). Plain text for now; the phone HUD styles both in task 19.
 */
export interface PromptLine {
  setPrompt(text: string | null): void;
  say(message: string, ms?: number): void;
  hide(): void;
}

export function createPromptLine(parent: HTMLElement): PromptLine {
  const box = document.createElement('div');
  box.style.cssText =
    'position:absolute;left:0;right:0;bottom:44px;display:flex;flex-direction:column;' +
    'align-items:center;gap:6px;pointer-events:none;font:15px system-ui,sans-serif;' +
    'text-shadow:0 0 5px #000;';
  const message = document.createElement('div');
  message.style.cssText = 'color:#e8eef5;min-height:1.2em;';
  message.setAttribute('role', 'status');
  const prompt = document.createElement('div');
  prompt.style.cssText = 'color:#9fd4e8;min-height:1.2em;letter-spacing:0.04em;';
  box.append(message, prompt);
  parent.appendChild(box);
  let timer: number | undefined;
  let lastPrompt: string | null = null;
  return {
    setPrompt(text) {
      if (text === lastPrompt) return;
      lastPrompt = text;
      prompt.textContent = text ?? '';
    },
    say(text, ms = 3500) {
      message.textContent = text;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        message.textContent = '';
      }, ms);
    },
    hide() {
      box.style.display = 'none';
    },
  };
}
