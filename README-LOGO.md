Instrucciones para mostrar el logo en la pantalla inicial

Para que el logo real aparezca en la pantalla de carga debes copiar el archivo del logo al directorio de assets del proyecto.

Ubicación del logo original (en tu máquina desde la descarga de `calculadora`):

c:\Users\Josue\Downloads\calculadora\calculadora\img\LogoCOOP.ico

Pasos recomendados:
1. Convertir `LogoCOOP.ico` a PNG (opcional pero recomendado) para mejor compatibilidad en Expo. Puedes usar cualquier conversor online o ImageMagick:
   - Con ImageMagick (si lo tienes instalado):
     magick convert LogoCOOP.ico LogoCOOP.png
2. Copiar el archivo convertido a la carpeta del proyecto:
   - Ruta destino (crear si no existe): `c:\Users\Josue\Documents\Node\proyeccion_coopefacsa\assets\images\`
   - Archivo final: `LogoCOOP.png`
3. Reinicia Metro/Expo para que detecte el nuevo asset. El código actual busca la imagen en la ruta asset:/assets/images/LogoCOOP.png

Notas:
- Si prefieres mantener el .ico, prueba copiar `LogoCOOP.ico` con el nombre `LogoCOOP.png` (renombrando) — pero es mejor convertir a PNG para evitar problemas.
- Una vez copiado y reiniciado, la pantalla inicial mostrará el logo encima del loader.
