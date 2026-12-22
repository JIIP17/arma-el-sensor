# Arma el sensor

<a href="https://jiip17.github.io/arma-el-sensor/"><picture><source type="image/avif" srcset="docs/avance.avif"><img src="docs/avance.webp" width="100%" alt="Las piezas caen una por una hasta completar el sensor, que manda su señal y hace brotar el campo"></picture></a>

**[Jugar](https://jiip17.github.io/arma-el-sensor/)** en la computadora o en el celular.

Un juego de un solo botón. Siete piezas viajan por un riel y las sueltas sobre la barra: batería, copa, bandeja, placa, junta, bisel y panel solar. Cuando el sensor está completo, manda su señal y el campo seco cobra vida.

> **English.** A one-button game made with the exploded view of the field sensor on enginelx.com. Drop seven parts onto the rod; when the sensor is complete it sends its signal and the dry field sprouts. Plain JavaScript, no libraries, no build step. Add `?l=en` to the address to play in English.

## Cómo se juega

- Suelta la pieza con un toque, un clic o la barra espaciadora.
- Si cae justo en el centro es «Perfecto». Los perfectos seguidos multiplican los puntos, hasta ×5.
- Si queda muy a un lado, se cae y gastas un repuesto. Empiezas con tres y recuperas uno por cada sensor que armas.
- El segundo sensor llega con viento, el tercero de noche y el cuarto con temblor. Después puede tocar cualquiera, cada vez más rápido.

`P` o `Esc` pausa el juego y `M` quita el sonido.

## Cómo está hecho

Son tres archivos: `index.html`, `estilo.css` y `juego.js`. Dibuja en un `<canvas>`, avanza a pasos fijos de 1/120 de segundo para que la dificultad sea la misma en cualquier pantalla y sintetiza los sonidos con Web Audio, sin archivos de audio. El récord se guarda en tu navegador y no se envía nada a ningún servidor.

Para correrlo en tu computadora:

```bash
python -m http.server
```

y abre `http://localhost:8000`.

## Licencia

El código tiene licencia [MIT](LICENSE). Las imágenes de `piezas/` son de [EngineLX](https://enginelx.com) y no se pueden reutilizar sin permiso. La tipografía es [Geist](https://github.com/vercel/geist-font), con [licencia OFL](fuentes/LICENCIA-Geist-OFL.txt).

Hecho por [Jose Luis Lipa Cerna](https://github.com/JIIP17).
