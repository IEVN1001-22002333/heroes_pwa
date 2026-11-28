import { Injectable, computed, signal } from '@angular/core';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    /** Lo guarda el script de index.html para no perder el evento si llega antes de Angular. */
    __pwaPrompt?: BeforeInstallPromptEvent;
  }
}

/** Instalación de la PWA: Chrome/Edge/Android con el aviso nativo; iPhone/iPad con instrucciones. */
export type Guia = 'ios' | 'safari-mac' | 'firefox-pc' | 'firefox-movil' | 'chromium' | 'otro';

@Injectable({ providedIn: 'root' })
export class PwaInstall {
  private evento = signal<BeforeInstallPromptEvent | null>(window.__pwaPrompt ?? null);

  readonly instalada = signal(this.enModoApp());
  readonly esIos =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /** Hay aviso nativo disponible. */
  readonly hayAvisoNativo = computed(() => this.evento() !== null);
  /** El botón se muestra siempre, salvo dentro de la app ya instalada. */
  readonly visible = computed(() => !this.instalada());
  /** Qué instrucciones mostrar cuando el navegador no da el aviso nativo. */
  readonly guia = signal<Guia>(this.detectaGuia());

  constructor() {
    window.addEventListener('pwa-prompt-ready', () => this.evento.set(window.__pwaPrompt ?? null));
    window.addEventListener('appinstalled', () => {
      this.instalada.set(true);
      this.evento.set(null);
      window.__pwaPrompt = undefined;
    });
    window.matchMedia('(display-mode: standalone)').addEventListener('change', () => this.instalada.set(this.enModoApp()));
  }

  /** Lanza el aviso nativo. Devuelve false si no hay: entonces se muestran las instrucciones. */
  async instalar(): Promise<boolean> {
    const e = this.evento();
    if (!e) return false;
    await e.prompt();
    const { outcome } = await e.userChoice;
    // el evento solo sirve una vez
    this.evento.set(null);
    window.__pwaPrompt = undefined;
    if (outcome === 'accepted') this.instalada.set(true);
    return true;
  }

  private detectaGuia(): Guia {
    const ua = navigator.userAgent;
    const movil = /android|iphone|ipad|ipod|mobile/i.test(ua) || navigator.maxTouchPoints > 1;
    if (this.esIos) return 'ios';
    if (/firefox|fxios/i.test(ua)) return movil ? 'firefox-movil' : 'firefox-pc';
    if (/chrome|chromium|crios|edg/i.test(ua)) return 'chromium';
    if (/safari/i.test(ua)) return 'safari-mac';
    return 'otro';
  }

  private enModoApp(): boolean {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  }
}
