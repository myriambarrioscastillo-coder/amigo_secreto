# Ficha Entregable — Laboratorio Aplicado N.º 1
**Asignatura:** Inteligencia Artificial para la Gestión (FEN UTalca)  
**Docente:** Héctor Orellana Rojas  

---

## 1. Identificación del Prototipo
- **Nombre de la aplicación:** Amigo Secreto Chile — Buscador de Regalos hasta $20.000 CLP
- **Autoría:** *[Completar con tu nombre]*
- **URL pública:** *[Completar tras publicar en GitHub Pages o Vercel]*
- **Captura de pantalla:** *[Insertar captura del prototipo funcionando en ventana privada]*

## 2. Problema Empresarial, Usuarios y Decisión Apoyada
- **Problema:** Durante diciembre y eventos corporativos ("amigo secreto"), las personas pierden tiempo navegando múltiples sitios de retail chileno para encontrar regalos útiles dentro de un presupuesto acotado ($20.000 CLP).
- **Usuarios:** Colaboradores de empresas, estudiantes y grupos familiares en Chile.
- **Decisión apoyada:** Selección rápida y comparación de regalos por categoría, tienda y presupuesto máximo, reduciendo el tiempo de búsqueda y evitando sobrepasar el tope acordado.

## 3. Fuentes Exploradas, Extracción y API Integrada
1. **Retail en Chile (Casaideas, Falabella, Paris, Ripley, Miniso):**
   - *Formato y actualización:* Sitios web de comercio electrónico con catálogos dinámicos y precios diarios en CLP.
   - *Restricciones observadas:* Al probar consultas automatizadas directas (`Invoke-RestMethod` / `Invoke-WebRequest`), plataformas como MercadoLibre Chile (`403 Forbidden`) y tiendas Shopify (`429 Too Many Requests`) aplican controles anti-bot. Respetando sus condiciones de uso, se estructuró un catálogo curado de **24 productos reales** hasta $20.000 CLP en `data/regalos.json` y `data/regalos.csv`, con enlaces directos a la búsqueda en cada tienda.
2. **API externa integrada (`https://mindicador.cl/api`):**
   - *Utilidad:* Entrega indicadores económicos oficiales de Chile en formato JSON.
   - *Uso en la app:* Consulta en tiempo real el **Dólar observado**, la **UF** y la **fecha de actualización**, calculando automáticamente el equivalente del tope de $20.000 CLP en USD (y de cada producto) con manejo de errores si la API no responde.

## 4. Uso de IA y Evidencia de Validación
- **Prompts principales utilizados:**
  - Prompt de partida adaptado del laboratorio para diseñar una interfaz web clara en HTML/CSS/JS que consuma `data/regalos.json` y `mindicador.cl/api`, con filtros por tienda, categoría, texto, rango de precio hasta $20.000 CLP y lista de favoritos.
- **Validaciones realizadas:**
  - Verificación directa de la respuesta JSON de `https://mindicador.cl/api` (valor del dólar observado y fecha).
  - Comprobación de que todos los precios del catálogo en `regalos.json` y `regalos.csv` sean menores o iguales a $20.000 CLP.
  - Manejo de errores en `fetch()` para que el catálogo siga funcionando aunque la API externa falle.

## 5. Reflexión Crítica: Valor, Limitaciones y Riesgos
- **Valor empresarial:** Centraliza la oferta de múltiples tiendas bajo un criterio único de presupuesto, facilitando la toma de decisiones de compra.
- **Limitaciones:** Los precios y el stock del archivo estático (`regalos.json`) no se actualizan en tiempo real frente a ofertas relámpago del retail, debido a las restricciones anti-scraping de los sitios.
- **Riesgos y mejoras futuras:** Para una implementación comercial real se requeriría integrar APIs oficiales de afiliados o feeds de catálogo autorizados por cada retailer, además de agregar imágenes de producto y disponibilidad por sucursal.
