## Actualización: Barra de Navegación Responsiva y Menú Móvil

Se implementó la barra de navegación principal (*Navbar*) y el menú lateral desplegable (*Drawer*) para dispositivos móviles utilizando **Tailwind CSS**, **DaisyUI** y vistas parciales (*partials*) de **Handlebars**.

### Archivos creados y modificados

* **`server/views/layouts/main.hbs`**
  * Se envolvió la estructura principal en el componente `drawer` de DaisyUI junto con el interruptor `<input id="mobile-drawer" type="checkbox" class="drawer-toggle" />`.
  * Se integraron los partials `{{> _navbar }}` (dentro de `drawer-content`) y `{{> _mobNavbar }}` (como contenedor hermano para el panel lateral móvil).

* **`server/views/partials/_navbar.hbs`**
  * **Sección izquierda (`navbar-start`):** Incluye el botón de menú hamburguesa visible únicamente en pantallas pequeñas (`lg:hidden`) vinculado a `#mobile-drawer`, además del logotipo (`/favicon.ico`) y el título `DWSSR`.
  * **Sección derecha (`navbar-end hidden lg:flex`):** Menú horizontal para escritorio con las secciones:
    * **Inicio** (`/`)
    * **Proyectos** (menú desplegable con *Listas* y *Crear*)
    * **Usuarios** (menú desplegable con *Ingresar*, *Salir* y *Registrarse*)
    * **Acerca de**

* **`server/views/partials/_mobNavbar.hbs`**
  * Menú lateral responsivo (`drawer-side z-40 lg:hidden`) con fondo superpuesto (`drawer-overlay`) para cerrar al tocar fuera.
  * Replica las mismas opciones de navegación del escritorio organizando los submenús de **Proyectos** (abierto por defecto con `<details open>`) y **Usuario** mediante etiquetas semánticas `<details>` y `<summary>`.

### Explicacion sobre los íconos (SVG en línea)

En lugar de crear archivos estáticos `.svg` independientes en `public/assets/` y referenciarlos mediante etiquetas `<img>`, se optó por incrustar los íconos de **Heroicons** directamente como **SVG en línea** con `stroke="currentColor"` y `fill="currentColor"`. Esto permite:

1. Heredar automáticamente los colores del tema de DaisyUI (`text-primary-content`, `text-base-content` y estados `hover`).
2. Evitar peticiones HTTP adicionales por cada ícono y prevenir errores `404` por rutas estáticas.

### Verificación

* Compilación de assets de frontend con `npm run build` (Vite).
* Pruebas visuales y funcionales en escritorio (`localhost:3000`) y en dispositivo móvil (comprobando el comportamiento responsivo, el botón hamburguesa y la apertura/cierre del *drawer*).