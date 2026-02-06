# ElectroTools Pro ⚡

**ElectroTools Pro** es una aplicación web profesional diseñada para electricistas, ingenieros y técnicos del sector eléctrico. Ofrece un conjunto de herramientas de cálculo precisas basadas en el **Reglamento Electrotécnico de Baja Tensión (REBT)** y un sistema integral para la gestión y diagnóstico de averías.

## 🚀 Características Principales

### 🧮 Calculadoras Técnicas (Normativa REBT)
Herramientas especializadas para el dimensionamiento y protección de instalaciones:

- **Cálculo de Sección de Cables**: 
  - Determina la sección recomendada (mm²) basándose en potencia, distancia, tensión (Monofásica 230V / Trifásica 400V) y material.
  - Verifica la caída de tensión (3%) y la intensidad máxima admisible.
  - Validez del cálculo según normativa.

- **Selección de Magnetotérmicos**: 
  - Calcula la corriente nominal y recomienda el calibre comercial adecuado.
  - Sugiere la curva de disparo (B, C, D) según el tipo de carga (resistiva, general, motores).
  - Aplica factores de seguridad configurables.

- **Selección de Diferenciales**: 
  - Recomienda la sensibilidad (30mA, 300mA, etc.) y el tipo de diferencial (AC, A, B).
  - Adaptado a diferentes entornos: Residencial, Industrial, Médico e Informático (IT).

### 🛠️ Gestión de Averías (Fault Management)
Un sistema robusto para documentar y consultar incidencias eléctricas:

- **Base de Conocimiento**: Catálogo predefinido de averías comunes (cortocircuitos, fugas a tierra, fallos de motor, etc.).
- **Detalles Técnicos**: Cada ficha incluye descripción, severidad, síntomas, herramientas necesarias y solución paso a paso.
- **Búsqueda y Filtrado**: Potente buscador por texto y filtros por categoría (Eléctrica, Protección, Cableado, Cuadro, Motor) y nivel de severidad.
- **Personalización**: Funcionalidad CRUD completa (Crear, Leer, Actualizar, Borrar) para registrar nuevas experiencias y soluciones.
- **Persistencia**: Almacenamiento local (LocalStorage) para conservar tus datos personalizados.

## 💻 Tecnologías Utilizadas

El proyecto está construido utilizando un stack moderno y eficiente:

- **Frontend**: React con TypeScript para una interfaz robusta y tipada.
- **Estilos**: Tailwind CSS para un diseño responsive y profesional.
- **Componentes UI**: Shadcn UI para elementos de interfaz accesibles y estéticos (Cards, Dialogs, Tabs, Toasts).
- **Iconos**: Lucide React.
- **Navegación**: React Router DOM.

## 📦 Instalación y Uso

1. Clona el repositorio:
   ```bash
   git clone https://github.com/tu-usuario/electrotools-pro.git
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## 🌐 Despliegue en GitHub Pages

Para publicar la aplicación en GitHub Pages:

1. Instala la dependencia `gh-pages`:
   ```bash
   npm install gh-pages --save-dev
   ```

2. Añade en `package.json`:
   - `"homepage": "https://<usuario>.github.io/<repositorio>"`
   - En `scripts`: `"predeploy": "npm run build"` y `"deploy": "gh-pages -d dist"`

3. Configura `vite.config.ts` añadiendo `base: '/<repositorio>/'`.

4. Ejecuta el despliegue:
   ```bash
   npm run deploy
   ```

5. En GitHub, ve a **Settings > Pages** y selecciona la rama `gh-pages`.

---
*Desarrollado para optimizar el flujo de trabajo del profesional eléctrico.*