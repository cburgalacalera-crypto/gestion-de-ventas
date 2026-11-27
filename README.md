# Gestión de Ventas · La Calera

Portal único para la fuerza de ventas del Canal Tradicional. Reúne tres procesos que antes iban por separado:

| Módulo | Qué hace | Cómo sale |
|---|---|---|
| **Gestión de Cartera** | Actualización de coordenadas, asignación a cartera y baja de clientes | Mensaje estándar a WhatsApp (bajas a su propio grupo) |
| **Gestión de Pagos** | Ampliación de pago y vouchers (6 estados) | El vendedor arma la solicitud y el supervisor la envía por correo desde su Outlook |
| **Mano a Mano** | Cambio de producto roto o en mal estado | Mensaje estándar a WhatsApp |

Perfiles: **Vendedor** (DNI + clave), **Supervisor** (correo + clave), **Oficina** (usuario + clave; *lectura* o *aprobación*).

> **Estado (27/11/2026):** Cartera y Mano a Mano usan el **padrón real en línea** (el mismo de Cambio Mano a Mano: los vendedores entran con su DNI). Gestión de Pagos sigue en **demo** hasta cargar los maestros de su servicio.

## Enlace

https://cburgalacalera-crypto.github.io/gestion-de-ventas/

## Accesos de la demo

| Perfil | Acceso |
|---|---|
| Vendedor real | Su DNI (padrón de Mano a Mano). La clave solo hace falta para Pagos |
| Vendedor demo | DNI `11111111` (Horizontal, SAP 215) o `22222222` (Mercados, SAP 2595), clave `1234` |
| Supervisor | `karen@ejemplo.com` o `ivan@ejemplo.com`, clave `1234` |
| Oficina | `aprobacion` / `aprobacion` o `lectura` / `lectura` (demo). Para cruzar los chats con datos reales se abre el padrón con la contraseña maestra de Mano a Mano |

En Oficina › Cartera y Oficina › Mano a Mano hay un botón **"Usar chat de ejemplo"**.

## Estructura

```
index.html          Página publicada (se genera desde src/, no editar a mano)
.nojekyll           Para que GitHub Pages sirva los archivos tal cual
docs/GUIA.md        Funcionamiento, formatos de mensaje y de Excel, reglas y pendientes
src/
  cuerpo.html       Pantallas del portal (vendedor, cartera, mano a mano, oficina, maestros)
  estilo.css        Diseño La Calera (verde, claro/oscuro, firma)
  core.js           Lector del chat de Cartera: mensajes, tipos, coordenadas, cruce con maestro
  padron.js         Padrón cifrado en línea (Apps Script de Mano a Mano) y lector original de Mano a Mano
  app.js            Navegación, ingreso, formularios, Excel de oficina y control de maestros
  ampliacion_v2.html Demo de Ampliación de pago v2 (se incrusta su lógica)
  logo.txt          Logo La Calera en base64
  build.py          Arma index.html a partir de src/
```

## Cómo actualizar

1. Editar los archivos de `src/`.
2. Ejecutar `python build.py` dentro de `src/`. Se reescribe `index.html`.
3. Subir los cambios a la rama `main`. GitHub Pages publica en uno o dos minutos.

**Nunca subir al repositorio** maestros reales, BUSCADOR_RH, claves ni chats exportados: el repositorio es público.

---
Desarrollado por: **Carlos Burga Vasquez** · Analista GPS – Canal Tradicional · La Calera
