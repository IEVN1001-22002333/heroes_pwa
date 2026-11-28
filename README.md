# Héroes de Dragon Ball (PWA)

Frontend en Angular que consume https://dragonball-api.com/api directamente (sin backend).
Estilos con Tailwind v4. Instalable como PWA y con los últimos datos disponibles sin conexión.

## Desarrollo

    npm install
    npm start

Abre http://localhost:4200 (en desarrollo el service worker está apagado).

## Probar la PWA

El service worker solo funciona con la compilación de producción:

    npm run build
    npx http-server dist/dragonball-heroes/browser -p 8080 -c-1

Abre http://localhost:8080, espera unos segundos y revisa en DevTools > Application
(Manifest y Service Workers). Para probar offline, marca "Offline" en la pestaña Network
o en Service Workers y recarga.

## Estructura

    src/app/heroes/heroes.ts               interfaces (IHeroes, IHeroeDetalle...)
    src/app/heroes/heroes.service.ts       HttpClient hacia dragonball-api.com
    src/app/heroes/heroes-filter-pipe.ts   pipe heroesFilter (nombre, raza, afiliación)
    src/app/heroes/heroes-list/            filtros, tarjetas y ficha de detalle
    src/app/heroes/bola/                   esfera del dragón (SVG decorativo)
    src/app/pwa-install.ts                 botón/aviso de instalación (Chrome, Edge, Android e iOS)
    src/app/app.ts                         aviso sin conexión y de versión nueva
    public/manifest.webmanifest            nombre, colores e iconos de la PWA
    ngsw-config.json                       qué guarda el service worker
