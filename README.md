# Mi Finanzas - App de Control de Gastos

Una aplicación web para controlar tus gastos, ingresos y deudas personales con IA integrada.

## 🚀 Características

- 💰 Registro de gastos e ingresos
- 📸 Escaneo de tickets con IA
- 💳 Gestión de deudas
- 👥 Sistema de usuarios (multi-usuario)
- 📊 Dashboard con resúmenes
- 🔔 Alertas de deudas próximas

## 📦 Desplegar en Vercel

### Opción 1: Desde la interfaz web (Más fácil)

1. Ve a [vercel.com](https://vercel.com) y crea una cuenta
2. Haz clic en "Add New Project"
3. Arrastra toda esta carpeta o conéctala desde GitHub
4. Vercel detectará automáticamente que es un proyecto Vite
5. Haz clic en "Deploy"
6. ¡Listo! Tu app estará en línea

### Opción 2: Desde la terminal

```bash
# Instalar Vercel CLI (solo la primera vez)
npm install -g vercel

# Desde esta carpeta, ejecutar:
vercel

# Seguir las instrucciones en pantalla
```

## 🛠️ Desarrollo Local

Si quieres probar la app localmente antes de desplegar:

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Abrir en el navegador: http://localhost:5173
```

## 📱 Uso

1. **Crear cuenta:** Regístrate con usuario y contraseña
2. **Registrar gastos:** Manual o con foto de ticket usando IA
3. **Gestionar deudas:** Añade y da seguimiento a tus deudas
4. **Ver resumen:** Dashboard con tu balance y alertas

## 🔒 Seguridad

- Los datos se guardan localmente en tu navegador
- Cada usuario tiene sus datos separados
- No se envía información a servidores externos (excepto para el análisis de tickets con IA)

## 🌐 Navegadores compatibles

- Chrome/Edge (recomendado)
- Safari
- Firefox
- Cualquier navegador moderno con soporte para ES6+

---

Desarrollado con ❤️ usando React + Vite
