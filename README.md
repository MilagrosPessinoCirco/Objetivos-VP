# Objetivos-VP

## Arquitectura

![Arquitectura de Gestión de Objetivos VP RRII](docs/architecture.drawio.svg)

La aplicación es una web part de SPFx que corre en el navegador y guarda todo en SharePoint Online. No tiene backend propio.

1. La persona abre la página de SharePoint que contiene la web part.
2. El navegador carga la aplicación publicada en el App Catalog.
3. La web part lee los grupos del sitio de la persona y define su rol.
4. Según ese rol, lee y guarda los datos en las listas de SharePoint, con PnPjs.

Para publicar una versión se genera el paquete `.sppkg` y se carga a mano en el App Catalog. El aviso por mail (línea punteada) está previsto en la especificación funcional (RF-18), pero no está implementado.

Para editar el diagrama, abrí `docs/architecture.drawio.svg` en https://app.diagrams.net o en VS Code con la extensión `hediet.vscode-drawio`. El mismo archivo es la imagen y el original editable.
