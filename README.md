# cuidado-mascotas
Proyecto 3- Media Pila

## Descripción
**Huellitas (Cuidado de Mascotas)** es una plataforma web que conecta a dueños de mascotas (clientes) con cuidadores, paseadores y veterinarios a domicilio (oferentes). Los oferentes configuran su disponibilidad semanal y publican servicios con precio, categorías y días/franjas horarias; los clientes exploran y filtran servicios, reservan turnos en un calendario interactivo y dejan reseñas al finalizar el servicio.

## Roles y funcionalidades principales
- **Oferente:**
  - Configura su perfil profesional (`disponibilidadSemanal`, zona, contacto, foto) y gestiona servicios con selección dinámica de días y franjas horarias (por ejemplo, `"Lunes - Tarde"` o `"Miércoles - Mañana"`).
  - Administra solicitudes de clientes (`pendiente`, `aceptada`, `rechazada`, `completada`) y bloquea fechas automáticamente al aceptar turnos.
  - Consulta estadísticas y reseñas recibidas.
- **Cliente:**
  - Explora el catálogo y aplica filtros combinables (categoría, precio máximo, calificación mínima, zona y disponibilidad).
  - Solicita servicios eligiendo día y franja horaria en un calendario interactivo que filtra y habilita los días según la franja seleccionada y respeta las fechas ya ocupadas/bloqueadas.
  - Revisa el estado de sus solicitudes, accede al contacto por WhatsApp del oferente cuando la solicitud está **aceptada** y deja reseñas cuando está **completada**.

## Reglas del negocio
- El rol (`cliente` u `oferente`) se elige al registrarse y no se puede modificar posteriormente.
- La disponibilidad del servicio y la reserva validan tanto el día de la semana como la franja horaria y las fechas bloqueadas.
- El contacto por WhatsApp del oferente se habilita únicamente cuando la solicitud pasa a estado **aceptada**.
- Solo se puede dejar una reseña si la solicitud está **completada**, y es única por par cliente-profesional.

## Instalación y puesta en marcha

### 1. Requisitos previos
- Tener instalado **Node.js** y **npm**.
- Contar con la cadena de conexión (`MONGODB_URI`) de la base de datos en MongoDB Atlas.

### 2. Clonar el proyecto e instalar dependencias
Abrí una terminal y ejecutá:

```bash
git clone https://github.com/Briiztegui/cuidado-mascotas.git
cd cuidado-mascotas/Backend
npm install
```
### 3. Configurar las variables de entorno y la base de datos

Para conectar el backend con la base de datos MongoDB del proyecto, creá un archivo llamado `.env` dentro de la carpeta `Backend`, tomando como base `Backend/.env.example`, luego en `.env` copie y pegue lo siguiente:

```bash
PORT=3000
MONGODB_URI=mongodb+srv://admin_mascotas:cuidadoMascotas@cluster0.evzw4e3.mongodb.net/
```
Levantá el servidor en modo desarrollo dentro de la carpeta `Backend`:

```bash
npm run dev
```
En la consola deberías ver: 
Servidor corriendo en http://localhost:3000
Conectado a MongoDB


