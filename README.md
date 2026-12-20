# Impex Lubricantes · Web Corporativa

Sitio web corporativo oficial de **Impex Lubricantes S.L.** para la presentación y distribución de **WD-PRO-4 Corrosion Protective** (anticorrosivo), **aceites base SN-180 y SN-350** y **azufre técnico granulado**.

---

## 📁 Estructura del Proyecto

```text
├── index.html                    # Página principal corporativa con visor de ficha técnica integrado
├── ficha-tecnica.html            # Ficha técnica oficial (imprimible y adaptable a PDF)
├── ficha-aceites-base.html       # Ficha técnica de los aceites base SN-180 y SN-350
├── ficha-azufre.html             # Ficha técnica del azufre técnico granulado
├── README.md                     # Documentación y guía de uso
├── assets/
│   ├── css/
│   │   ├── style.css             # Estilos principales de la web
│   │   ├── ficha-tecnica.css     # Estilos de la ficha técnica y visor modal (optimizado para pantalla e impresión A4)
│   │   └── pipe-mask.css         # Máscara en Base64 para compatibilidad directa file://
│   ├── js/
│   │   └── main.js               # Lógica interactiva (slider, modal ficha técnica, menú móvil, carrusel)
│   └── img/
│       ├── brand/                # Logotipos e isotipos oficiales en SVG
│       │   ├── impex-favicon.svg
│       │   ├── impex-isotipo.svg
│       │   ├── impex-logo-horizontal.svg
│       │   ├── impex-logo-horizontal-mono-blanco.svg
│       │   ├── impex-logo-principal.svg
│       │   └── impex-logotipo.svg
│       ├── sectors/              # Imágenes de los 8 sectores industriales (01 a 08)
│       ├── tuberia-normal.webp   # Pieza tratada con WD-PRO-4 (comparador)
│       ├── tuberia-oxidada.webp  # Pieza oxidada sin protección (comparador)
│       └── almacen-impex.webp    # Fotografía corporativa e instalaciones logísticas
├── tools/
│   ├── preview.cjs               # Servidor de previsualización local (Node.js)
│   ├── package-pipe-mask.cjs     # Generador de la máscara de tubería en base64
│   └── verify-assets.cjs         # Script de verificación de integridad de recursos
└── sources/                      # Recursos de diseño y prompts de generación
    ├── originals/                # Imágenes originales en alta calidad (la web usa las versiones WebP)
    ├── prompts/                  # Prompts de generación de imágenes
    └── work/                     # Recortes y pruebas de procesado de imagen
```

---

## 🚀 Cómo Visualizar la Web

### Opción 1: Servidor Local (Recomendado)
Abre una terminal en este directorio y ejecuta:
```bash
node tools/preview.cjs
```
Accede en tu navegador a:
👉 **[http://127.0.0.1:4173/](http://127.0.0.1:4173/)**

Para ver la ficha técnica directamente:
👉 **[http://127.0.0.1:4173/ficha-tecnica.html](http://127.0.0.1:4173/ficha-tecnica.html)**

### Opción 2: Apertura Directa en el Navegador
Haz doble clic sobre `index.html` o `ficha-tecnica.html` en el explorador de archivos para abrirlos directamente en cualquier navegador moderno.

---

## ✨ Características y Componentes
- **Ficha Técnica Oficial WD-PRO-4**:
  - Visor modal interactivo integrado en la web que se abre al pulsar *"Ver ficha técnica"* o *"Ficha técnica"*.
  - Vista independiente en [ficha-tecnica.html](file:///c:/Users/Den%C3%ADs/Documents/Codex/2026-09-14/ficha-tecnica.html).
  - Botón directo de **Imprimir / Guardar en PDF** con estilos `@media print` optimizados para 2 páginas A4 exactas.
- **Comparador Antes/Después**: Slider interactivo con soporte táctil, ratón y flechas del teclado.
- **Cabecera Dinámica**: Ajuste automático del contraste y cambio de logotipo según el color de fondo en el scroll.
- **Carrusel de Productos**: WD-PRO-4, aceites base y azufre con el mismo formato; rota cada 8 segundos (`ROTATION_MS` en `main.js`), con botón de pausa, pestañas, flechas y deslizamiento táctil.
- **Carrusel de Sectores**: 8 sectores industriales con desplazamiento suave por pasos y autoplay.
- **Menú Responsive**: Navegación adaptada a pantallas grandes, tablets y móviles con menú desplegable.
- **Formulario de Contacto**: Validación de campos en tiempo real.
