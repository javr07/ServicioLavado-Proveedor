# MiApp Proveedor

Aplicación móvil para **proveedores (operadores) de un servicio de limpieza de vehículos a domicilio**. Es la contraparte de la app de cliente: el proveedor recibe propuestas de servicio según su ubicación, las acepta, atiende el servicio y puede cancelarlo con evidencia fotográfica. Está hecha con React Native + Expo y se conecta a un backend propio (REST/JSON) y a Firebase Authentication.

> **Importante:** este repositorio es solo el cliente móvil del proveedor. Todos los datos de ejemplo están sustituidos por valores de relleno (`example.com`, ceros, etc.), así que **la app no funcionará hasta que completes la configuración de este documento**. El backend no se incluye.

---

## 1. Qué hace la app

1. **Registro con código de invitación:** el proveedor se registra con correo, contraseña, teléfono y un **código de invitación** emitido por el backend. Al registrarse se envía su ubicación actual. El backend responde si el código no existe, ya está asignado a otro correo o si el correo no es válido.
2. **Inicio de sesión** con Firebase Auth (correo/contraseña), con recuperación de contraseña. Se exige tener el correo verificado.
3. **Disponibilidad:** el proveedor puede activarse o desactivarse (`ChangeStatus`). Mientras está disponible, la app **envía su ubicación en segundo plano** al backend (`UpdateLocation`) para que le lleguen servicios cercanos.
4. **Administrar servicios:** lista de servicios/propuestas del proveedor, con detalle del vehículo y la ubicación en el mapa, y opción de **aceptar** una propuesta (`AddService`).
5. **Servicio en curso ("Ahora"):** consulta del servicio activo, verificación de las pertenencias del cliente (`CheckBelonging`) y botón **Iniciar / Finalizar** (`changeStatusServ`).
6. **Cancelar un servicio** con una **fotografía de evidencia** tomada con la cámara.
7. **Catálogo de vehículos** (tipo, marca, modelo) consultado al backend para mostrar los datos del vehículo de cada servicio.
8. **Notificaciones push** (Expo Notifications): la app registra el token del dispositivo en el backend.

### Stack

| Área | Tecnología |
|---|---|
| Framework | Expo SDK 50, React Native 0.73, React 18 |
| Estado | MobX / mobx-react |
| Navegación | React Navigation (stack + drawer) |
| Formularios | Formik + Yup |
| Autenticación | Firebase Auth (SDK web v9) |
| Mapas | react-native-maps (Google Maps) |
| Ubicación en segundo plano | expo-location + expo-task-manager |
| Cámara | expo-camera |
| Notificaciones | expo-notifications |
| UI | styled-components, react-native-paper, reanimated, rn-notify |

---

## 2. Qué debes cambiar para que funcione

### 2.1 Checklist rápido

| # | Archivo | Qué cambiar | Valor de relleno actual |
|---|---|---|---|
| 1 | `.env` (nuevo, no se sube a git) | Variables de Firebase y la clave de Google Maps (ver sección 3) | — |
| 2 | `src/store/ConfigStore.js` | `endpoint` de tu backend y `mail` de contacto | `https://api.example.com/endpoints/index.php/`, `contacto@example.com` |
| 3 | `app.json` → `expo.owner` | Tu usuario/organización de Expo | `your-expo-username` |
| 4 | `app.json` → `expo.extra.eas.projectId` | ID de tu proyecto EAS (se genera con `eas init`) | `00000000-0000-0000-0000-000000000000` |
| 5 | `app.json` → `ios.bundleIdentifier` y `android.package` | Tus identificadores de app | `com.example.miappproveedor` |
| 6 | `app.json` → `name`, `slug`, `version`, `android.versionCode` | Nombre visible, slug y versiones | `Mi App Proveedor`, `miapp-proveedor` |
| 7 | `app.json` → `android.intentFilters[].data[].host` | Tu dominio para abrir la app con enlaces | `example.com` |
| 8 | `google-services.json` | Reemplazar por el archivo real de tu proyecto Firebase (Android / notificaciones push) | Valores de relleno |
| 9 | `app.json` → `android.googleServicesFile` | Está comentado: descoméntalo para usar tu `google-services.json` | Comentado |
| 10 | `app.config.js` | Descomentar la línea de la clave de Google Maps de iOS si compilas para iOS | Comentada |
| 11 | `assets/` | Reemplazar tu logo, ícono y splash (ver sección 7) | Logo sin texto |

### 2.2 Detalles importantes

- **Textos de marca:** el nombre "Mi App" aparece también en `MainScreen.js` (etiqueta de versión del menú lateral), en los permisos de cámara y ubicación de `app.json` y en el título/cuerpo de la notificación persistente de ubicación (`MainScreen.js` y `CardsServScreen.js`).
- **Comentarios en `app.json`:** el archivo contiene líneas comentadas (`//`). Expo las acepta, pero herramientas externas que exijan JSON estricto pueden quejarse; si te ocurre, elimina esos comentarios.
- **Actualizaciones OTA:** `app.json` tiene `updates.enabled: true`, pero el proyecto no incluye `expo-updates`. Si no vas a usar actualizaciones por aire, puedes ponerlo en `false` o eliminar el bloque.
- **Configuración persistida:** `ConfigStore` guarda en `AsyncStorage` el estado de disponibilidad (`available`). Si cambias de entorno, reinstala la app o borra sus datos.

---

## 3. Variables de entorno

El código lee las variables con `process.env.*`, y `babel.config.js` las carga desde un archivo `.env` en la raíz (con `react-native-dotenv`). El archivo `.env` ya está en `.gitignore`.

```env
# Firebase (consola de Firebase → Configuración del proyecto → Tus apps → App web)
API_KEY=
AUTH_DOMAIN=
DATABASE_URL=
PROJECT_ID=
STORAGE_BUCKET=
MESSAGING_SENDER_ID=
APP_ID=

# Google Cloud
ANDROID_MAP_KEY=     # Maps SDK for Android (se lee en app.config.js al compilar)
IOS_MAP_KEY=         # Opcional: solo si activas la línea de iOS en app.config.js
```

- Para **compilaciones en EAS**, define las mismas variables como *secrets* o *environment variables* del proyecto (`eas secret:create` / panel de Expo). `ANDROID_MAP_KEY` debe existir **en el momento de la compilación**.
- Si las variables llegan vacías en la app, revisa que el plugin `react-native-dotenv` esté cargando el `.env` y reinicia Metro con caché limpia: `npx expo start -c`.
- **Restringe tus claves** de Google por aplicación (SHA-1 y paquete en Android) y por API.

### Google Cloud

- Habilita **Maps SDK for Android** (y para iOS si lo usas).

### Firebase

- Activa **Authentication → Método de acceso → Correo electrónico/contraseña**.
- Descarga el `google-services.json` de la app Android registrada con **tu** `android.package` y reemplaza el archivo del proyecto.

---

## 4. Backend que necesita la app

La app **no incluye servidor**. Espera una API REST en `configObject.endpoint` que responda JSON con la forma:

```json
{ "status": 200, "data": ... }
```

Cualquier `status` distinto de `200` se trata como error (el registro usa además `501`, `502` y `503` para correo inexistente, código de invitación inexistente y código ya asignado). Las rutas que consume son:

| Ámbito | Ruta | Método | Uso |
|---|---|---|---|
| Usuario | `proveedor/AddUser` | POST | Registro con código de invitación, ubicación y teléfono |
| Usuario | `proveedor/UpdateCode` | POST | Código de sesión tras el login |
| Usuario | `proveedor/UpdatePushUser` | POST | Token de notificaciones push |
| Disponibilidad | `proveedor/ChangeStatus` | PUT | Activar / desactivar al proveedor |
| Ubicación | `proveedor/UpdateLocation` | POST | Ubicación en segundo plano |
| Servicios | `proveedor/GetServices` | POST | Servicios y propuestas del proveedor |
| Servicios | `proveedor/AddService` | POST | Aceptar un servicio |
| Servicios | `proveedor/CheckBelonging` | PUT | Confirmar pertenencias del cliente |
| Servicios | `proveedor/changeStatusServ` | PUT | Iniciar / finalizar el servicio |
| Servicios | `proveedor/CancelService` | POST | Cancelar un servicio |
| Catálogo | `cliente/GetVehiclesCAT` | GET | Tipos, marcas y modelos de vehículos |
| Vehículos | `cliente/AddVehicle` | POST | Alta de vehículo (solo la usa `RegisterVehForm.js`, ver nota) |

Algunas rutas (las que llama `CardsServScreen.js`) envían además el encabezado `Authorization` con el código de sesión (base64 de correo + token de Firebase) que guarda `AuthStore`; tu backend debe validarlo.

Los parámetros exactos de cada ruta están en el código que las llama (busca `configStore.configObject.endpoint`). Si prefieres cambiar los nombres de ruta, edita esas llamadas.

> **Nota:** `src/components/Forms/RegisterVehForm.js` (alta de vehículo) está incluido pero **no está conectado a ninguna pantalla ni a la navegación**. Puedes eliminarlo o conectarlo a un `Stack.Screen` en `MainAppComponent.js`.

---

## 5. Ubicación en segundo plano y permisos

La app declara permisos de **cámara** y **ubicación** (incluida la de segundo plano) y el servicio `RECEIVE_BOOT_COMPLETED`:

- En Android, la ubicación en segundo plano muestra una **notificación persistente** y requiere que **declares el uso en Google Play Console**, con justificación y, normalmente, un video de demostración. Si no la necesitas, elimina `ACCESS_BACKGROUND_LOCATION` y el bloque `expo-location` de `app.json`.
- En iOS se usa `UIBackgroundModes: ["location"]`; Apple exige justificar este modo en la revisión.
- Ajusta los textos de permisos (`NSCameraUsageDescription`, `NSLocationWhenInUseUsageDescription`, `cameraPermission`, `isAndroidBackgroundLocationEnabled`) a tu marca e idioma.

---

## 6. Notificaciones push

- La app obtiene un *Expo Push Token* y lo envía al backend con `UpdatePushUser`.
- Requiere **dispositivo físico** y un `projectId` de EAS válido (`expo.extra.eas.projectId`).
- En Android, sube a EAS las credenciales de FCM / tu `google-services.json` y descomenta `android.googleServicesFile` en `app.json`.
- En iOS necesitas cuenta de Apple Developer y credenciales APNs (EAS las gestiona).

---

## 7. Imágenes y marca

El texto del logo original fue eliminado de los siguientes archivos, que ahora solo contienen el emblema (auto con salpicadura sobre fondo azul o verde):

`assets/logo.png`, `logo_azul.png`, `iconAppStore.png`, `iconPlay.png`, `iconNoti.png`

Sustitúyelos por tu propio logo **conservando nombre y tamaño**:

| Archivo | Uso | Tamaño |
|---|---|---|
| `iconAppStore.png` | Ícono de iOS | 512×512 |
| `iconPlay.png` | Ícono adaptativo de Android (primer plano) | 512×512 |
| `iconNoti.png` | Ícono de notificaciones | 96×96 |
| `logo.png` | Splash (`app.json`) y logo dentro de la app | 512×512 |
| `logo_azul.png` | Variante azul del logo | 512×512 |

Algunas imágenes (`Carwash1.jpg`, `Carwash2.png`) pueden tener licencia de terceros: verifica que puedas redistribuirlas.

---

## 8. Cómo ejecutarla

Requisitos: Node.js LTS, npm, cuenta de Expo y (para compilar) EAS CLI (`npm i -g eas-cli`).

```bash
npm install
npx expo start -c        # desarrollo
```

- **No uses Expo Go:** la app depende de Google Maps, ubicación en segundo plano y notificaciones, que requieren una compilación nativa. Genera un build de desarrollo con EAS e instálalo en tu dispositivo.
- Compilar con EAS:
  ```bash
  eas login
  eas init                              # genera tu projectId
  eas build --profile development --platform android
  eas build --profile production  --platform android   # AAB para tienda
  ```
- Si Metro indica que no encuentra el módulo `buffer` (se importa en `LoginScreen.js`), instálalo con `npm install buffer`.
- El script `npm run build` (`expo build:android`) usa el sistema antiguo de Expo; utiliza EAS Build en su lugar.
- El perfil `submit.production` de `eas.json` está vacío: complétalo para subir a las tiendas.

---

## 9. Antes de publicar tu versión

- Hay varios `console.log` que imprimen datos sensibles (la solicitud de registro con ubicación y teléfono, el objeto de usuario de Firebase y los tokens). Elimínalos o desactívalos en producción.
- La app envía al backend un código en base64 formado con el correo y el *refresh token* de Firebase (`UpdateCode`). Asegúrate de que tu backend lo valide y proteja correctamente, y considera un esquema de autenticación basado en el ID token de Firebase.
- No subas `.env`, `google-services.json` reales, claves de Google ni credenciales de EAS al repositorio.
