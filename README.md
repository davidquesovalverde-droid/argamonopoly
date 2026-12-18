# Argamonopoly Online — prototipo inicial

## Qué incluye
- Salas con código de 4 letras.
- Hasta 6 personas por sala y robots opcionales para completar plazas.
- Vista de tablero para televisión (`/?tv=CODIGO`) y controles desde móviles.
- Dados, movimiento, compra de propiedades, alquiler básico, impuestos y cartas de Suerte.
- Dinero inicial de 1.500 € por jugador.

## Cómo probarlo en un ordenador
1. Instala Node.js 18 o superior.
2. Descomprime el proyecto y abre una terminal en esta carpeta.
3. Ejecuta `npm install` y después `npm start`.
4. En el ordenador abre `http://localhost:3000`, crea una sala y comparte el código.
5. Para que otros móviles se conecten en la misma red Wi-Fi, abre en ellos `http://IP-LOCAL-DEL-ORDENADOR:3000`.
6. En la televisión abre `http://IP-LOCAL-DEL-ORDENADOR:3000/?tv=CODIGO`, o transmite la pestaña con Chromecast.

## Publicarlo para jugar desde cualquier lugar
Este prototipo necesita desplegar `server.js` en un alojamiento Node.js que admita WebSockets (por ejemplo, Render, Railway o Fly.io). Al publicarlo, se comparte la URL pública. Para Chromecast, lo más sencillo en esta primera versión es abrir el enlace TV en el navegador de Google TV/Android TV o transmitir la pestaña Chrome; no incluye todavía integración certificada con el botón Google Cast.

## Importante: estado del prototipo
Es una base jugable para probar salas, turnos y movimientos, no una versión comercial terminada. Antes de una partida real conviene completar y probar: reglas oficiales detalladas, cárcel y dobles, hipotecas, venta/intercambio, bancarrota, casas por grupo de color, guardado/reconexión, seguridad y pruebas en varios móviles. Los nombres de calles que no se facilitaron se han dejado como casillas provisionales para revisión.

## Estructura
- `server.js`: servidor y estado de las partidas.
- `public/index.html`: interfaz.
- `public/style.css`: tablero adaptable y modo TV.
- `public/app.js`: conexión y controles.

## Fotografía de Quesos Valverde
La foto aportada por el usuario se utiliza en todas las casillas marcadas como relacionadas con queso: «Quesos Valverde» y «Museo del Queso».
