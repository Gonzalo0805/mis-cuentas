# 💶 Mis cuentas

**App web de finanzas personales pensada para el móvil.** Apunta un gasto en 3 toques, pon límites por categoría y ahorra cada mes con un plan.

👉 **Pruébala:** https://gonzalo0805.github.io/mis-cuentas/

Funciona en cualquier navegador y se instala como una app normal (*Compartir → Añadir a pantalla de inicio*). Sin registro y sin servidores: tus datos se guardan solo en tu dispositivo.

<p>
  <img src="screenshots/2-resumen.png" width="200" alt="Resumen del mes">
  <img src="screenshots/3-apuntar.png" width="200" alt="Apuntar un gasto">
  <img src="screenshots/4-informes.png" width="200" alt="Informes">
  <img src="screenshots/8-modo-oscuro.png" width="200" alt="Modo oscuro">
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
- Objetivo de ahorro mensual (porcentaje de los ingresos o cantidad fija)
- Límites por categoría, con sugerencia automática según tu gasto medio
- Metas de ahorro con cuánto apartar al mes para llegar a la fecha
- Movimientos fijos mensuales que se añaden con un toque
- Varias cuentas y tarjetas, con transferencias entre ellas

**Y además:** modo oscuro, modo privacidad (oculta los importes), funciona sin conexión, exportación a CSV y copia de seguridad.

## 🛠️ Cómo está hecha

- **Un solo archivo HTML** con JavaScript sin frameworks ni dependencias
- **Gráficas propias en SVG**, interactivas al tocar
- **PWA**: manifest y service worker para instalarla y usarla sin conexión
- **Datos en `localStorage`**: nada sale del dispositivo
- **Privada por diseño**: sin dependencias ni recursos externos (la fuente va incluida) y con una política de seguridad (CSP) que impide a la app conectarse a ningún otro sitio
- Desarrollada con la ayuda de IA ([Claude](https://claude.ai)), con diseño, requisitos y pruebas iterados a mano

## 🚀 Ejecutarla en local

```bash
git clone https://github.com/Gonzalo0805/mis-cuentas.git
cd mis-cuentas
python3 -m http.server 8000
# abre http://localhost:8000
```

## 📄 Licencia

MIT. Úsala, cópiala y mejórala libremente.
