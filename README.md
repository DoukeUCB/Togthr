# Togthr - Red Social Profesional (Fotos, Videos y Código)

Togthr es una aplicación web moderna estilo Instagram diseñada para creadores de contenido, fotógrafos y programadores. Permite compartir imágenes, videos y fragmentos de código con resaltado de sintaxis, dar "Me gusta", comentar y reportar contenido inapropiado. 

Este proyecto se desarrolló como proyecto final para la asignatura **Tecnologías Web**, cumpliendo con los estándares de diseño moderno, seguridad JWT, roles y arquitectura por capas.

---

## 📁 Estructura del Proyecto (Monorepositorio)

El repositorio está dividido en dos partes principales:
- **/frontend**: Aplicación cliente construida con **React, TypeScript, React Router, Axios, Context API y CSS Vanilla**.
- **/backend**: Servidor API construido con **Node.js, Express y MongoDB (Mongoose)** con arquitectura de 3 capas (Controladores, Servicios, Modelos).

---

## 🚀 Guía de Inicio Rápido

### Requisitos Previos
1. Tener instalado [Node.js](https://nodejs.org/).
2. Tener una base de datos local de [MongoDB](https://www.mongodb.com/try/download/community) activa (por defecto se conecta a `mongodb://localhost:27017/togthr`).

---

### Paso 1: Configurar e Iniciar el Backend

1. Abre una terminal y colócate en la carpeta del backend.
2. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```
3. Ejecuta el script de semilla para limpiar la base de datos y sembrar datos de prueba:
   ```bash
   npm run seed
   ```
   *Este comando creará cuentas de prueba y publicaciones con reportes listos para probar.*
4. Inicia el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
   *El servidor se levantará en el puerto 5000: `http://localhost:5000`.*

---

### Paso 2: Configurar e Iniciar el Frontend

1. Abre otra ventana de la terminal y colócate en la carpeta del frontend.
2. Instala las dependencias del cliente:
   ```bash
   npm install
   ```
3. Inicia la aplicación en modo desarrollo:
   ```bash
   npm run dev
   ```
   *La aplicación se levantará en: `http://localhost:5173`.*

---

## 🔑 Credenciales de Prueba (Generadas por el Seeder)

Una vez ejecutado `npm run seed`, puedes ingresar inmediatamente con las siguientes cuentas:

### 1. Rol: Administrador
- **Correo**: `admin@togthr.com`
- **Contraseña**: `admin123`
- **Permisos**: Acceso al panel de administración para eliminar publicaciones y realizar el borrado lógico de cuentas críticas.

### 2. Rol: Usuario Regular (Buen Comportamiento)
- **Correo**: `carlos@togthr.com`
- **Contraseña**: `user123`
- **Permisos**: Ver publicaciones, dar likes, comentar, reportar y realizar el CRUD de sus propios posts y cuenta personal.

### 3. Rol: Usuario Regular (Elegible para Suspensión)
- **Correo**: `spammer@togthr.com`
- **Contraseña**: `user123`
- **Estado**: Tiene 10 reportes distribuidos en 3 posts distintos. Al iniciar sesión como Administrador, este usuario figurará como "Crítico (Infracción)" y podrás suspender su cuenta. Una vez suspendida, esta cuenta ya no podrá iniciar sesión.

---

## 🛠️ Detalle de las Reglas de Negocio Implementadas

- **CRUD de Cuenta**: El usuario puede registrarse (Create), ver su perfil (Read), editar sus datos o contraseña (Update), y eliminar su propia cuenta (Delete - lo cual borra en cascada todas sus publicaciones).
- **CRUD de Publicaciones**: Un usuario solo puede editar y eliminar las publicaciones que le pertenecen. La validación se hace tanto en la interfaz (botones invisibles para otros usuarios) como en la API de forma segura mediante el token JWT.
- **Sistema de Reportes y Likes**: Las interacciones son persistentes en MongoDB. Los reportes guardan el ID de quien reporta y la razón del reporte.
- **Regla de Suspensión (Borrado Lógico)**: Un usuario es elegible para suspensión si acumula un mínimo de 10 reportes en más de 2 publicaciones distintas. El Administrador ejecuta la suspensión desde el panel, lo que cambia el campo `isSuspended: true` en la base de datos.
- **SEO Dinámico**: Implementación de metadatos dinámicos y Open Graph en el frontend utilizando un Hook personalizado (`useSEO.ts`).
- **Diseño Móvil**: Completamente responsivo, con transiciones suaves y estética de vidrio esmerilado (glassmorphism).
