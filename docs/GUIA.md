# Guía · Gestión de Ventas

Versión DEMO del 27/11/2026.

## 1. Inicio y perfiles

La portada tiene tres entradas: **Vendedor**, **Supervisor** y **Oficina**. Al entrar, la barra superior muestra quién está dentro y atajos a los módulos de su perfil.

| Perfil | Ingreso | Ve |
|---|---|---|
| Vendedor | DNI + clave | Gestión de Cartera, Gestión de Pagos, Mano a Mano |
| Supervisor | Correo + clave | Bandeja de ampliaciones de pago de su equipo |
| Oficina (lectura) | Usuario + clave | Excel de Cartera y Mano a Mano, bandeja de Pagos |
| Oficina (aprobación) | Usuario + clave | Lo anterior, más validar/cerrar pagos y Control de maestros |

## 2. Gestión de Cartera (vendedor → WhatsApp)

Tres pestañas. El cliente se busca por nombre o código dentro de la cartera del vendedor (nombre oculto: `PED*** LUI***`).

| Pestaña | Campos | Grupo |
|---|---|---|
| Act. de coordenadas | Cliente, nueva ubicación (GPS del celular, enlace/coordenadas pegadas o toque en el mapa), dirección nueva, referencia, teléfono nuevo (opcionales) | Grupo de cartera de la sede |
| Asignación | Código/DNI/RUC del cliente, nombre, ubicación | Grupo de cartera de la sede |
| Baja (en rojo) | Cliente, motivo, código que se queda (si es doble código), observación (obligatoria si el motivo es OTRO) | BAJAS DE CLIENTES - LA CALERA |

- El mapa muestra el punto actual del maestro y el nuevo, con la distancia entre ambos.
- Un enlace corto `maps.app.goo.gl` se rechaza: no trae la coordenada.

Mensajes:

```
*CORRECCIÓN DE CLIENTE*
SOLICITUD: ACTUALIZACIÓN DE COORDENADAS | ASIGNACIÓN A MI CARTERA
COD CLIENTE: 1018720            (o DOC CLIENTE + NOMBRE CLIENTE en asignación)
VENDEDOR (SAP): 215
COORDENADAS: -11.9605, -77.0492
UBICACIÓN: https://maps.google.com/?q=-11.9605,-77.0492
ORIGEN: GPS | ENLACE | COORDENADAS | MAPA
PRECISIÓN GPS: 8 m              (solo con GPS)
DIRECCIÓN NUEVA / REFERENCIA / TELÉFONO NUEVO   (solo si se llenan)

*BAJA DE CLIENTE*
COD CLIENTE: 1018755
VENDEDOR (SAP): 215
MOTIVO: CIERRE DEFINITIVO | CAMBIO DE GIRO | DOBLE CÓDIGO | CAMBIO RAZÓN SOCIAL | CAMBIO DE DISTRITO | MOROSO | OTRO
COD QUE SE QUEDA: ...           (solo doble código)
OBS: ...
```

## 3. Gestión de Pagos (vendedor → supervisor → oficina)

Es la Ampliación de pago v2 sin cambios de lógica: PENDIENTE → SOLICITUD ENVIADA → VOUCHER ADJUNTADO → VOUCHER ENVIADO → PAGADO → CANCELADO. El supervisor envía por su Outlook con el correo armado; destinatarios distintos para Horizontal y Mercados. Detalle completo en el proyecto *Ampliación de pago*.

## 4. Mano a Mano (vendedor → WhatsApp)

Cliente, producto 1 (y opcional producto 2) con cantidad y presentación (unidades, jabas x180, media jaba x90, paquetes), total de huevos, motivo, fecha que llegó, teléfono 2, dirección 2, volumen de compra y observación. Se envía al grupo **CAMBIO MANO A MANO - LA CALERA** y luego las fotos.

> Los productos de la demo son ilustrativos (solo PRTER-00034 es real). Falta la lista oficial.

## 5. Oficina

### 5.1 Cartera: chat → Excel

Se cargan uno o varios chats exportados (`.zip` o `.txt`). El nombre del archivo da la columna **Cartera**: `CARTERA_AREQUIPA.zip` → `Arequipa (27/11)`.

Descargas:

1. **`Carteras_consolidado_AAAA-MM-DD.xlsx`** (formato del piloto), dos hojas:
   - `Solicitudes`: Asignación, Coordenadas, Otro y Por confirmar.
   - `Altas (no pegar)`: altas y prospectos.

   | Cartera | Identificador | TipoIdentificador | URL_Maps | Latitud | Longitud | Vendedor | NombreCliente | Observacion | FechaSolicitud | TipoSolicitud | CodVendedor |
   |---|---|---|---|---|---|---|---|---|---|---|---|

   - Encabezado Arial 11 negrita blanca sobre azul, cuerpo Arial 10, fila 1 fija, autofiltro, Observacion ancha con ajuste de línea.
   - `Identificador` como texto (DNI/RUC del maestro, o el que vino en el chat). `TipoIdentificador` siempre `Documento`.
   - `Latitud`/`Longitud` numéricas con 7 decimales. `URL_Maps` es el enlace original.
   - `FechaSolicitud` es la fecha y hora tal como aparece en el chat.
   - `TipoSolicitud`: según lo que el mensaje menciona primero. Sin tipo pero con documento y ubicación → `Por confirmar`.
   - `Vendedor` = "código nombre" (nombre desde el padrón); `CodVendedor` numérico sin ceros a la izquierda.
   - `Observacion` reúne: tipo, `CAMBIO DE DIRECCIÓN: …` (frase exacta para el validador) o `Dirección: …`, referencia, teléfono, `INCOMPLETA: …`, `NO RESUELTO: enlace corto…`, documento irregular, reenviado, rechazos y notas del soporte (`RECHAZADA por …: "…"`), duplicados en el chat y entre días, cliente de otro vendedor, punto a más de 5 km y "Atendida según chat".
2. **`BAJAS_CLIENTES_dd.mm.aa.xlsx`**: bajas aparte, con motivo y código que se queda.

Lectura del chat:
- Acepta el formato del formulario y los mensajes escritos a mano (plantillas con guiones, en dos mensajes, ubicación antes del texto, varios clientes en un mensaje).
- Quita las imágenes incrustadas en base64 y los mensajes de sistema.
- Personal de soporte: nombre que empieza con 🔰 o contiene "GPS"/"soporte". Sus "procesado"/"SOLICITUDES PROCESADAS" marcan atendidas; "no procede", "DNI errado", "no figura", "otra ruta"… se anotan como rechazo de la solicitud anterior.
- Chat vacío: se avisa y no genera filas.

**Historial entre días (en este equipo):** con "Solo mensajes nuevos" activado, al descargar el consolidado los mensajes quedan marcados y en la siguiente exportación (acumulativa) solo se procesa lo nuevo. También recuerda los clientes ya pedidos para marcar `DUPLICADO: mismo cliente pedido el …`. El historial vive en el navegador de esa PC; "Olvidar historial" lo borra.

### 5.2 Mano a Mano: chat → Excel

`CAMBIO_MANO_A_MANO_dd.mm.aa.xlsx` con hojas CAMBIO MANO A MANO, DETALLE y RESUMEN. Alertas: cliente no encontrado, SAP ≠ maestro, producto no reconocido, cantidad no leída, menos de 50 unidades, reenvío.

### 5.3 Pagos

Bandeja de la Ampliación de pago: ver vouchers; con *aprobación*, validar el pago y cerrar.

### 5.4 Control de maestros (solo aprobación)

| Maestro | Fuente | Lo usa |
|---|---|---|
| Padrón de vendedores | BUSCADOR_RH · DIARIO | Ingreso del vendedor, supervisor y canal |
| Clientes | Maestro de clientes / PERIODO POLIGONOS | Cartera, Mano a Mano y RUC/DNI en Pagos (sin BAJA, INACTIVO, ANULADO, CERRADO, ELIMINADO) |
| Supervisores y claves | CLAVES_JEFATURAS · ACCESO TOTAL | Ingreso del supervisor |
| Conductores y placas | Programación de reparto · PROPIOS | Pagos |
| Destinatarios por canal | Hoja CANALES | Correo del supervisor |
| Productos Mano a Mano | Lista de productos | Mano a Mano |

Se sube el Excel, la página encuentra la hoja y las columnas por nombre y muestra una vista previa (las claves se ocultan). En la demo **no se guarda**.

## 6. Limitaciones y pendientes

- **Enlaces cortos antiguos** (`maps.app.goo.gl`): la página no puede abrirlos; quedan como `NO RESUELTO`. Opciones: resolverlos con el Apps Script o desde Chrome.
- **Historial** por navegador: para compartirlo entre varias PC hay que guardarlo en el Sheet del servicio.
- Conectar el ingreso y los maestros al servicio real (padrón cifrado + Apps Script/Sheet de Pagos).
- Lista oficial de productos Mano a Mano y significado de la columna KARDEX.
- Altas: hoy llegan escritas a mano; se puede agregar una pestaña "Alta / Prospecto" si se decide.
