import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';
import { PwaInstall } from './pwa-install';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.html',
})
export class App {
  private sw = inject(SwUpdate);
  pwa = inject(PwaInstall);

  sinConexion = signal(!navigator.onLine);
  hayVersionNueva = signal(false);
  private dialogoIos = viewChild<ElementRef<HTMLDialogElement>>('dialogoIos');

  constructor() {
    window.addEventListener('online', () => this.sinConexion.set(false));
    window.addEventListener('offline', () => this.sinConexion.set(true));

    // el service worker solo está activo en la compilación de producción
    if (this.sw.isEnabled) {
      this.sw.versionUpdates
        .pipe(
          filter((e): e is VersionReadyEvent => e.type === 'VERSION_READY'),
          takeUntilDestroyed(),
        )
        .subscribe(() => this.hayVersionNueva.set(true));
    }
  }

  actualizar(): void {
    this.sw.activateUpdate().then(() => document.location.reload());
  }

  async instalar(): Promise<void> {
    const huboAviso = await this.pwa.instalar();
    if (!huboAviso) this.dialogoIos()?.nativeElement.showModal();
  }

  cerrarIos(): void {
    this.dialogoIos()?.nativeElement.close();
  }
}
