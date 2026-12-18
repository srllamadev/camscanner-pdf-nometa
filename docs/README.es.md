# PDF Scanner

Escanea y exporta un PDF sin metadatos incrustados del documento o de las imágenes. PDF Scanner procesa las páginas en tu dispositivo y las descarga en un único PDF.

**Documentación**

[English](../README.md) · [Español](README.es.md) · [Русский](README.ru.md) · [简体中文](README.zh-Hans.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt-BR.md)

## ¿Para qué sirve?

- Convierte fotos de recibos, apuntes, formularios o documentos en papel en un PDF de varias páginas.
- Elimina metadatos incrustados de las fotos, como datos de la cámara y coordenadas GPS, al crear el PDF.
- Recorta, gira, reordena y elimina páginas antes de descargarlas. La app funciona localmente y no requiere cuenta ni base de datos.

## Inicio rápido

Instala [Node.js](https://nodejs.org/) 22.14 o posterior, que incluye npm. Necesitas Git para clonar el repositorio.

```sh
git clone https://github.com/srllamadev/camscanner-pdf-nometa.git
cd camscanner-pdf-nometa
npm ci
npm run dev
```

En Windows, después de clonar o extraer el repositorio, haz doble clic en **Start-Scanner.bat**. Instala las dependencias en el primer uso y abre el escáner en el navegador. Mantén la ventana abierta mientras usas la app. Pulsa `Ctrl+C` para detenerla.

Abre en el navegador la URL local que muestra Vite. Para usar la cámara en vivo, utiliza `localhost` en el mismo dispositivo o sirve la aplicación mediante HTTPS. También puedes importar imágenes.

## Cómo usar el escáner

1. Abre la aplicación. Usa el selector de idioma de la barra superior si lo necesitas.
2. Elige **Abrir cámara** para capturar una página o **Importar imágenes** para seleccionar archivos JPG, PNG o WebP.
3. Arrastra las cuatro esquinas para recortar, gira la imagen si hace falta y pulsa **Añadir página**.
4. Edita, reordena o elimina páginas en el panel **Páginas**. Pulsa **Descargar PDF** cuando termines.

### Capturas de pantalla

**1. Inicia desde el área de escaneo**

![Inicia desde el área de escaneo](../assets/img/1_Panel.png)

**2. Selecciona una imagen para importar**

![Selecciona una imagen para importar](../assets/img/2-Import-Image.png)

**3. Ajusta el recorte y añade la página**

![Ajusta el recorte y añade la página](../assets/img/3-Add-Page.png)

**4. Revisa las páginas y descarga el PDF**

![Revisa las páginas y descarga el PDF](../assets/img/4-export.png)

## Privacidad y límites

Las imágenes se decodifican, recortan y vuelven a codificar en el navegador. La app elimina los bloques opcionales de metadatos JPEG y crea un PDF nuevo con los metadatos automáticos desactivados. No sube documentos ni guarda un historial. La sesión se vacía al iniciar la descarga.

La app admite hasta 12 páginas, 24 MiB por imagen importada y 32 MiB de imágenes procesadas por sesión. El texto y las marcas visibles permanecen en los píxeles. El navegador controla el destino del archivo y puede usar almacenamiento temporal interno.

## Compilar y verificar

```sh
npm test
npm run build
npm run preview
```

Las pruebas comprueban la eliminación de metadatos JPEG y la estructura del PDF generado. Para desplegar, sirve `dist/` desde un alojamiento estático HTTPS.

## Estructura del proyecto

- `assets/img/` — Capturas de la documentación.
- `docs/` — README traducidos.
- `src/main.ts` — Cámara, editor y sesión.
- `src/scan-image.ts` — Decodificación, recorte y codificación.
- `src/jpeg.ts` — Filtrado de metadatos JPEG.
- `src/pdf.ts` — Generación de PDF.
- `src/i18n.ts` — Mensajes y selección de idioma.
- `src/locales/` — Traducciones adicionales.
- `tests/` — Pruebas de metadatos.
- `AGENTS.md` — Instrucciones para agentes de código.
