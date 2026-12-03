---
name: java-bikes-design
description: Manual de diseño de la tienda JAVA Bikes (javacletas). Usar siempre que se diseñe, cree o modifique cualquier página, componente o flujo del proyecto — catálogo, ficha de producto, reserva, home, navegación — para mantener la identidad visual y la coherencia entre pantallas.
---

# JAVA Bikes — Manual de diseño

Esta skill es el sistema de diseño del proyecto. Actúa como referencia obligatoria para cualquier trabajo de UI/UX en esta tienda. Las demás skills instaladas (`frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`) aportan conocimiento general; esta define las decisiones concretas de JAVA Bikes y tiene prioridad en caso de conflicto.

## Identidad visual

- Estilo: **deportivo premium**. Sensación de tienda de bicicletas de gama alta, no de marketplace genérico.
- Paleta base:
  - **Grafito** como color dominante (fondos oscuros o superficies principales).
  - **Blanco cálido** como fondo claro y color de texto sobre grafito.
  - **Rojo de acento** reservado para CTA, estados activos, indicadores y detalles de marca. No usarlo como color de fondo amplio ni para texto corrido.
- Respetar el logotipo y la identidad original de JAVA Bikes. No rediseñar la marca ni inventar variaciones del logo.
- Tipografía, espaciados, radios de borde, sombras y botones: definirlos una vez y reutilizarlos en todas las páginas. Si ya existen en el código, usar los existentes; no introducir variantes nuevas sin motivo.

## Fotografía e imágenes

- Usar **bicicletas reales**: fotografías grandes, de calidad, que muestren el producto completo y detalles de cuadros, soldaduras, transmisión y componentes.
- Las imágenes de producto son protagonistas: darles espacio, no encogerlas para meter más texto.
- Prohibido: renders genéricos, ilustraciones de stock, imágenes de placeholder como resultado final, y cualquier foto de una bicicleta que no corresponda al modelo real.
- Si no hay fotografía real disponible para un producto, pedirla al usuario o dejar un hueco marcado explícitamente — nunca sustituir por una imagen inventada sin avisar.

## Componentes del sistema

Reutilizar estos componentes con comportamiento y aspecto consistentes:

- **Tarjeta de bicicleta**: imagen, nombre del modelo, categoría, precio, indicador de disponibilidad y CTA de ver/reservar. Mismo layout en todas las listas.
- **Selector de talla y color**: siempre visible en la ficha de producto, con las opciones no disponibles claramente deshabilitadas (no ocultas sin explicación).
- **Galería de producto**: imagen principal grande + miniaturas; zoom o ampliación si el proyecto lo soporta.
- **Indicadores de stock**: estados claros y consistentes (disponible, pocas unidades, agotado, bajo pedido). Mismo lenguaje visual en tarjeta, ficha y resumen.
- **Resumen de reserva**: muestra modelo, talla, color, precio y pasos siguientes antes de confirmar.

## Marketing y jerarquía de mensajes

- Jerarquía clara: un mensaje principal por sección, apoyado por un subtítulo corto como máximo.
- CTA principales centrados en dos acciones: **explorar el catálogo** y **reservar**. No competir con CTA secundarios ruidosos.
- Tono: cercano y experto, propio de una tienda de barrio especializada — sin jerga de e-commerce agresivo ni urgencias artificiales ("¡solo quedan 2!" solo si es un dato real).
- Precios siempre visibles y honestos; nada de precios tachados o descuentos inventados.

## Experiencia móvil

- Diseñar mobile-first o, como mínimo, verificar siempre el resultado en móvil.
- Navegación sencilla: pocas opciones en el menú principal, catálogo a un toque.
- Filtros usables con el pulgar: categorías claras, sin paneles enrevesados ni filtros que se solapen con el contenido.
- La reserva debe ser corta: mínimo de campos imprescindibles. Sin formularios largos, sin registro obligatorio si no es necesario.

## Coherencia entre páginas

- Antes de crear una pantalla nueva, revisar las existentes y reutilizar: colores, tipografías, espacios, botones, tarjetas y patrones de layout.
- Si una pantalla nueva obliga a un patrón nuevo, integrarlo en el sistema (mismos tokens) en lugar de improvisar un estilo aislado.
- Al cambiar un componente compartido, comprobar las demás páginas donde se usa.

## Datos reales — regla estricta

- **No inventar** precios, fotografías, componentes, tallas, disponibilidad ni especificaciones.
- Todo dato de producto debe venir del catálogo/datos reales del proyecto o ser confirmado por el usuario.
- Los datos de ejemplo solo son aceptables como scaffolding temporal y deben marcarse como tales hasta sustituirse.

## Checklist de calidad — obligatorio antes de dar por terminada una pantalla

No dar por terminada una pantalla sin revisar:

- [ ] Escritorio y móvil (ambos, no solo uno)
- [ ] Estado vacío (sin resultados, catálogo vacío, carrito/reserva vacía)
- [ ] Estado de error (fallo de carga, producto no encontrado)
- [ ] Estados de disponibilidad (disponible, agotado, pocas unidades)
- [ ] Coherencia con el resto de páginas (colores, tipografía, componentes)
- [ ] Ningún dato inventado: precios, fotos, tallas y stock son reales o marcados como pendientes

## Sistema visual v2 (rediseño)

- **Fotos fundidas**: las fotos de producto llevan fondo blanco de proveedor; se funden con la página vía `mix-blend-mode: multiply` (`.img-blend`). Sin cajas, sin marcos, sin sombras. Ojo: no fundir sobre fondo oscuro.
- **`fit` en ProductImage**: `contain` (defecto, fotos sobre blanco → blend) o `cover` (fotos de escena/estudio con fondo propio, p. ej. Suprema, Siluro, T3). Se marca en los datos del catálogo.
- **`studio`**: superficie un tono por debajo del fondo (`--color-studio`) para huecos de imagen y bandas suaves, en vez de bordes.
- **Display fluido**: escala `text-display-2xl` a `sm` con `clamp()`; el hero usa la mayor.
- **Hero de Inicio**: 100dvh, fondo claro, texto + CTA a la izquierda, bici grande sangrando por la derecha (scale + translate) con caption/precio bajo la línea. En móvil: texto, CTA, bici, precio.
- **Entrada única**: solo el hero se anima (texto sube, bici desliza). `fill-mode: backwards` para que la animación no aisle el blend ni bloquee el hover.
- **Header**: transparente, hairline solo al hacer scroll (centinela + IntersectionObserver). Menú móvil con enlaces grandes en cascada; hamburguesa de dos trazos que gira a X.
- **Rail**: `.rail` horizontal con snap y desborde de gutter para el carrusel de componentes.
- **Catálogo**: chips de categoría + barra de filtros horizontal pegajosa (top-18). Rejilla 2 columnas para bicis (fotos grandes), 3 para componentes.
- **Secciones**: py-24/32, titulares grandes. Bandas grafito para momentos concretos (calculadora de talla, "Reservar es sencillo", origen del nombre en /marca, visita en /newfit) y footer; nunca dos seguidas.

## Sistema visual v3 (páginas /marca y /newfit, catálogo)

- **Patrón editorial**: titular `text-display-xl` a la izquierda (5/12) y texto a la derecha (7/12), separadores `border-t` finos en vez de cajas.
- **Ghost text**: palabra gigante en `text-graphite/[0.05]`, `whitespace-nowrap`, solo en aperturas de página.
- **Cifras**: `BrandStats` con contador al entrar en pantalla (respeta reduced motion). Solo cifras reales.
- **Tarjeta de producto**: superficie `bg-paper rounded-md` sobre `warm-white`, estado en píldora arriba a la izquierda, flecha circular abajo a la derecha (rojo en hover), meta "Disciplina · Material" derivada de la ficha (`productDiscipline`, `productMaterial`).
- **Calculadora de talla** (`SizeCalculatorSection`): banda grafito, estatura grande, lista de modelos con la talla por tabla oficial; sin tabla → "Consulta". CTA a WhatsApp.
- Chips de categoría `rounded-full`.
