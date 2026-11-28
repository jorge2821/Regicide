# Regicide Boss Tracker

App complementaria (no oficial) para el juego de cartas cooperativo **Regicide**.
Sirve para llevar la vida, el ataque y el progreso de los 12 enemigos.
Es una **PWA**: se instala en el iPhone desde Safari, funciona sin conexión y guarda la partida sola.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la pantalla |
| `styles.css` | Diseño visual y animaciones |
| `app.js` | Toda la lógica (daño, curación, deshacer, guardado…) |
| `manifest.json` | Nombre, icono y modo «app» |
| `service-worker.js` | Guarda la app en el iPhone para usarla sin conexión |
| `icons/` | Iconos de la app |
| `.nojekyll` | Indica a GitHub Pages que publique los archivos tal cual |

## Cómo se usa

- **Teclado**: escribe el daño (p. ej. `1` `2`) y pulsa **APLICAR DAÑO**.
- **−1 / −3 / −5 / −10**: aplican daño al instante con un solo toque.
- **✚ Curar**: el teclado y los botones pasan a curar. Después de usarlos, vuelven solos al modo Daño.
- **♠ Ataque** (o tocar la franja de ataque): registra la reducción de ataque de las picas.
- **Deshacer**: revierte la última acción (también los cambios de enemigo).
- **Carta del jefe**: tócala para cambiar el palo.
- **Contador 1/12** (arriba a la derecha): muestra la corte enemiga; toca una carta para ir a ese enemigo.
- **☰ Ajustes**: permitir superar la vida máxima, mantener la pantalla encendida, reiniciar el enemigo o empezar una partida nueva.

## Publicar una actualización

Si cambias algún archivo, sube también una nueva versión de `CACHE_VERSION` en `service-worker.js`
(por ejemplo `rbt-v1.0.1`). Así el iPhone descarga los cambios la próxima vez que abras la app con conexión.

La guía completa de instalación está en `INSTALACION.md`.
