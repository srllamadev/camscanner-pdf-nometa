# PDF Scanner

Digitalize e exporte um PDF sem metadados incorporados do documento ou das imagens. O PDF Scanner processa as páginas no seu dispositivo e as baixa em um único PDF.

**Documentação**

[English](../README.md) · [Español](README.es.md) · [Русский](README.ru.md) · [简体中文](README.zh-Hans.md) · [हिन्दी](README.hi.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [বাংলা](README.bn.md) · [Português](README.pt-BR.md)

## Para que serve?

- Transforme fotos de recibos, anotações, formulários ou documentos em papel em um PDF com várias páginas.
- Remova metadados incorporados às fotos, como dados da câmera e coordenadas GPS, ao criar o PDF.
- Recorte, gire, reorganize ou exclua páginas antes de baixar. O aplicativo funciona localmente sem conta ou banco de dados de documentos.

## Início rápido

Instale o [Node.js](https://nodejs.org/) 22.14 ou superior, que inclui npm. Você precisa do Git para clonar o repositório.

```sh
git clone https://github.com/srllamadev/camscanner-pdf-nometa.git
cd camscanner-pdf-nometa
npm ci
npm run dev
```

No Windows, após clonar ou extrair o repositório, clique duas vezes em **Start-Scanner.bat**. Ele instala as dependências no primeiro uso e abre o scanner no navegador. Mantenha a janela aberta enquanto usa o aplicativo. Pressione `Ctrl+C` para parar o servidor.

Abra no navegador o endereço local exibido pelo Vite. Para usar a câmera ao vivo, utilize `localhost` no mesmo dispositivo ou sirva o aplicativo por HTTPS. Você também pode importar imagens.

## Como usar o scanner

1. Abra o aplicativo. Se necessário, escolha o idioma no seletor superior.
2. Escolha **Abrir câmera** para capturar uma página ou **Importar imagens** para selecionar arquivos JPG, PNG ou WebP.
3. Arraste os quatro cantos para recortar, gire se necessário e selecione **Adicionar página**.
4. Edite, reorganize ou exclua páginas no painel **Páginas**. Selecione **Baixar PDF** quando terminar.

### Capturas de tela

**1. Comece na área de digitalização**

![Comece na área de digitalização](../assets/img/1_Panel.png)

**2. Selecione uma imagem para importar**

![Selecione uma imagem para importar](../assets/img/2-Import-Image.png)

**3. Ajuste o recorte e adicione a página**

![Ajuste o recorte e adicione a página](../assets/img/3-Add-Page.png)

**4. Revise as páginas e baixe o PDF**

![Revise as páginas e baixe o PDF](../assets/img/4-export.png)

## Privacidade e limites

As imagens são decodificadas, recortadas e recodificadas no navegador. O aplicativo remove blocos opcionais de metadados JPEG e cria um PDF com os metadados automáticos desativados. Ele não envia documentos nem guarda histórico. A sessão é limpa quando o download começa.

O limite é de 12 páginas, 24 MiB por imagem importada e 32 MiB de imagens processadas por sessão. Textos e marcas visíveis permanecem nos pixels. O navegador controla o local de salvamento e pode usar armazenamento temporário interno.

## Compilar e verificar

```sh
npm test
npm run build
npm run preview
```

Os testes verificam a remoção de metadados JPEG e a estrutura do PDF gerado. Para publicar, sirva `dist/` em uma hospedagem estática HTTPS.

## Estrutura do projeto

- `assets/img/` — Capturas da documentação.
- `docs/` — README traduzidos.
- `src/main.ts` — Câmera, editor e sessão.
- `src/scan-image.ts` — Decodificação, recorte e codificação.
- `src/jpeg.ts` — Filtragem de metadados JPEG.
- `src/pdf.ts` — Geração de PDF.
- `src/i18n.ts` — Textos e seleção de idioma.
- `src/locales/` — Traduções adicionais.
- `tests/` — Testes de metadados.
- `AGENTS.md` — Instruções para agentes de código.
