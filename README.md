# 💶 Mis cuentas

**App web de finanzas personales pensada para el móvil.** Apunta un gasto en 3 toques, pon límites por categoría y ahorra cada mes con un plan.

👉 **Pruébala:** https://gonzalo0805.github.io/mis-cuentas/

Funciona en cualquier navegador y se instala como una app normal: en iPhone, Safari → *Compartir → Añadir a pantalla de inicio*; en Android, Chrome → *⋮ → Instalar app*. Desde el ordenador muestra un QR para pasarla al móvil. Sin registro y sin servidores: tus datos se guardan solo en tu dispositivo.

<p>
  <img src="screenshots/2-resumen.png" width="200" alt="Resumen del mes">
  <img src="screenshots/3-apuntar.png" width="200" alt="Apuntar un gasto">
  <img src="screenshots/4-informes.png" width="200" alt="Informes">
  <img src="screenshots/8-modo-oscuro.png" width="200" alt="Modo oscuro">
</p>
<p>
  <img src="screenshots/9-fin-de-mes.png" width="200" alt="Mes que empieza el día que cobras">
  <img src="screenshots/11-selector-mes.png" width="200" alt="Selector de meses">
  <img src="screenshots/7-metas.png" width="200" alt="Metas de ahorro">
  <img src="screenshots/5-gasto-acumulado.png" width="200" alt="Gasto acumulado">
</p>

## ✨ Qué hace

**Apuntar rapidísimo**
- Teclado numérico propio con calculadora integrada (+ − × ÷): `3 × 12,5` o `90 ÷ 3`
- Categorías ordenadas por las que más usas, con lo que te queda de cada límite
- *Añadir con un toque*: detecta los gastos que repites (el café, el abono…)
- Deshacer después de guardar o borrar

**Saber cómo vas**
- "Te quedan para gastar" y cuánto puedes gastar al día lo que queda de mes
- Indicador de ritmo que tiene en cuenta los gastos fijos (alquiler, suscripciones)
- Avisos automáticos: "a este ritmo gastarás X", "Restaurantes va un 45 % por encima de tu media"

**Informes**
- En qué se va el dinero (gráfico circular por categoría)
- Gasto acumulado día a día frente al mes anterior y al ritmo ideal
- Qué días de la semana gastas más y tus gastos más grandes
- Ingresos frente a gastos, ahorro mensual y evolución por categoría a 6 y 12 meses

**Planificar**
- Tu mes empieza el día que cobras: día 1, un día concreto o el *último día laborable*. Si la nómina llega unos días antes, cuenta para el mes siguiente
- Objetivo de ahorro mensual (porcentaje de los ingresos o cantidad fija)
- Límites por categoría, con sugerencia automática según tu gasto medio
- Metas de ahorro con cuánto apartar al mes para llegar a la fecha
- Movimientos fijos mensuales que se añaden con un toque (o se saltan un mes concreto), con plantilla editable
- Metas vinculadas al saldo de una cuenta, si quieres que se actualicen solas
- Varias cuentas y tarjetas, con transferencias entre ellas

**Y además:** selector de meses (o desliza a los lados) y botón *Hoy*, modo oscuro, modo privacidad (oculta los importes), funciona sin conexión, exportar a CSV e importar el CSV de tu banco, y copia de seguridad.

## 🛠️ Cómo está hecha

- **HTML, CSS y JavaScript sin frameworks ni dependencias**: `index.html`, `app.css`, `app.js` (pantallas) y `core.js` (fechas, "mes financiero", importes y CSV, sin pantalla)
- **Gráficas propias en SVG**, interactivas al tocar
- **PWA**: manifest y service worker para instalarla y usarla sin conexión
- **Datos en `localStorage`**: nada sale del dispositivo
- **Privada por diseño**: sin dependencias ni recursos externos (la fuente va incluida) y con una política de seguridad (CSP) que impide a la app conectarse a otros sitios y ejecutar scripts que no sean los suyos
- **Pruebas** del núcleo con el test runner de Node: `node --test`
- Desarrollada con la ayuda de IA ([Claude](https://claude.ai)), con diseño, requisitos y pruebas iterados a mano

## 🚀 Ejecutarla en local

```bash
git clone https://github.com/Gonzalo0805/mis-cuentas.git
cd mis-cuentas
python3 -m http.server 8000
# abre http://localhost:8000
```

Para publicar una versión nueva, cambia el número `?v=` en `index.html` (los tres archivos) y el de `version.json`: la app lo detecta y se actualiza sola.

## 📄 Licencia

MIT. Úsala, cópiala y mejórala libremente.
