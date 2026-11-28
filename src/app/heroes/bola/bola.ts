import { Component, computed, input } from '@angular/core';

// Posiciones de las estrellas (viewBox 100x100) para esferas de 1 a 7 estrellas
const POSICIONES: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[39, 50], [61, 50]],
  3: [[50, 36], [38, 58], [62, 58]],
  4: [[38, 38], [62, 38], [38, 62], [62, 62]],
  5: [[50, 28], [29, 46], [71, 46], [38, 70], [62, 70]],
  6: [[30, 38], [50, 38], [70, 38], [30, 62], [50, 62], [70, 62]],
  7: [[50, 26], [71, 38], [71, 62], [50, 74], [29, 62], [29, 38], [50, 50]],
};
const RADIO: Record<number, number> = { 1: 18, 2: 13, 3: 11, 4: 10.5, 5: 9, 6: 8.5, 7: 7.5 };

function estrella(cx: number, cy: number, r: number): string {
  const puntos: string[] = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.42;
    puntos.push(`${(cx + rad * Math.cos(ang)).toFixed(1)},${(cy + rad * Math.sin(ang)).toFixed(1)}`);
  }
  return puntos.join(' ');
}

/** Esfera del dragón decorativa. El tamaño se le da desde fuera con clases (size-10, etc.). */
@Component({
  selector: 'app-bola',
  standalone: false,
  host: { class: 'inline-block', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 100 100" class="size-full" focusable="false">
      <circle cx="50" cy="50" r="46" fill="#FFB627" stroke="#0F1E4A" stroke-width="5" />
      <ellipse cx="33" cy="29" rx="15" ry="8" transform="rotate(-32 33 29)" fill="#FFE29A" />
      @for (p of puntos(); track $index) {
        <polygon [attr.points]="p" fill="#D7263D" stroke="#0F1E4A" stroke-width="1.5" stroke-linejoin="round" />
      }
    </svg>
  `,
})
export class Bola {
  estrellas = input(4);

  puntos = computed(() => {
    const n = Math.min(7, Math.max(1, Math.round(this.estrellas())));
    return POSICIONES[n].map(([x, y]) => estrella(x, y, RADIO[n]));
  });
}
