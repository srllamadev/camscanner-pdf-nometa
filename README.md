# camscanner-pdf-nometa

Escáner web que abre en inglés. El selector de la barra superior ofrece español, ruso, chino simplificado, hindi, árabe estándar, francés, bengalí y portugués de Brasil. Captura páginas con la cámara o importa JPG, PNG y WebP. Ajusta las cuatro esquinas, rota y ordena las páginas. Descarga un solo PDF.

## Ejecutar

Requiere Node.js 22.14 o posterior.

```sh
npm ci
npm run dev
```

Abre la dirección que muestra Vite. La vista en vivo usa `localhost` en desarrollo y HTTPS al acceder desde otro dispositivo. Si la cámara en vivo falla, la app ofrece el selector de captura del dispositivo y permite importar fotos.

```sh
npm test
npm run build
npm run preview
```

`dist/` se puede servir desde un alojamiento estático HTTPS.

## Datos y exportación

- La aplicación procesa todo en el navegador. La sesión contiene hasta 12 páginas y 32 MiB en JPEGs procesados, con un lado máximo de 2600 píxeles por página. Las imágenes importadas admiten hasta 24 MiB por archivo.
- Al confirmar cada página se descarta la referencia al original y se conserva el JPEG procesado con su miniatura. Volver a editar una página recorta a partir de esa versión. El recorte original completo se recupera importando o capturando la imagen otra vez.
- La app descarga un PDF con un nombre en el idioma activo y con páginas A4 verticales u horizontales según la imagen. Crea el PDF con los metadatos automáticos desactivados e incrusta únicamente JPEGs reencodificados sin segmentos APP ni comentarios.
- Al iniciar la descarga se vacía la sesión y se liberan las miniaturas y la cámara. El enlace temporal de descarga se libera después de entregarlo al navegador. El navegador gestiona la confirmación de guardado y el destino final. Cancelar la descarga en el navegador después de iniciarla no restaura la sesión.
- La app no usa una base de datos, almacenamiento web ni un servidor de documentos. El navegador puede gestionar internamente archivos temporales. Las fechas del sistema de archivos y los datos visibles en las páginas pertenecen al archivo guardado y a su contenido, respectivamente.

## Código

- `src/main.ts` gestiona la sesión, la cámara y el editor.
- `src/i18n.ts` y `src/locales/` contienen los textos de la interfaz.
- `src/scan-image.ts` aplica orientación, rotación, recorte de perspectiva y compresión.
- `src/jpeg.ts` conserva la información necesaria para decodificar el JPEG y descarta metadatos opcionales.
- `src/pdf.ts` arma el PDF nuevo con las imágenes procesadas.
- `npm test` comprueba bloques de metadatos en JPEG y la estructura de un PDF multipágina.
