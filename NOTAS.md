# CosultaMovil — notas del proyecto

App Android (Capacitor + React + TypeScript) para una casa de empeños: registra empeños de celulares, motos y bicicletas y ayuda a no recibir equipos robados o bloqueados.

## Estado actual

- **Consultar**: el IMEI se escanea con la cámara (Tesseract.js lee los dígitos de la foto), se escribe a mano o se busca dentro de un texto pegado (por ejemplo un correo). Se valida con Luhn.
- **Consulta del IMEI**: es manual y asistida. La app copia el IMEI y abre el portal oficial https://www.imeicolombia.com.co/ (Base de Datos Negativa, tiene CAPTCHA). El empleado vuelve y marca el resultado: Limpio, Robado, Bloqueado por mora o Pendiente.
- **Robado / Bloqueado por mora**: no se guardan sin una casilla de confirmación.
- **Nuevo empeño**: artículo, cliente, avalúo, préstamo, fechas. Tiquete consecutivo automático.
- **Reglas**: préstamo ≤ avalúo; vencimiento posterior a la fecha de empeño; cédula y teléfono numéricos.
- **Empeños**: búsqueda por IMEI, cédula, nombre o tiquete. Vencidos primero, luego "vence en 7 días o menos", luego vigentes.
- **Historial**: consultas de IMEI guardadas.
- Los datos se guardan en el teléfono con `localStorage`.

## Decisiones tomadas

- No hay API pública para consultar la Base de Datos Negativa: la CRC la reserva para operadores y autoridades. Por eso la consulta es manual.
- GSMA Device Check se descartó por ahora (se pidió información, sin respuesta).
- La herramienta de PayJoy solo dice si un IMEI está ligado a sus productos; no sirve como verificación de robo.
- Equipos financiados (PayJoy y similares) pueden tener bloqueo por MDM que no aparece en la base oficial. Hay que revisarlo en el propio equipo.
- Diseño: manual de marca InvenLote con el nombre CosultaMovil (Cosulta azul #005198 + Movil naranja #F28C1B), Poppins + Inter, radio 5 px, un solo botón naranja por pantalla, estados como texto de color.

## Pendientes

1. Lista de verificación de MDM / administradores del dispositivo antes de guardar un celular.
2. Campo "Financiado por" y casilla "Documento de compra revisado".
3. Pasar el almacenamiento de `localStorage` a SQLite (`@capacitor-community/sqlite`).
4. Fotos del artículo.
5. Patrón de desbloqueo dibujado en pantalla y guardado cifrado.
6. Tiquete en PDF para guardar o compartir.
7. Que el OCR funcione sin internet (hoy descarga el idioma la primera vez).
8. Probar en el teléfono y corregir lo que salga.

## Compilar e instalar en el teléfono (Windows)

```powershell
npm install
npm run build
npx cap sync android
cd android
.\gradlew.bat assembleDebug
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r app\build\outputs\apk\debug\app-debug.apk
```

Necesita en `android/local.properties`:
```
sdk.dir=C\:\\Users\\USUARIO\\AppData\\Local\\Android\\Sdk
```
y en `android/gradle.properties` (JDK 21 de Android Studio):
```
org.gradle.java.home=C\:\\Program Files\\Android\\Android Studio\\jbr
```

## Reglas para el código

- Textos sencillos en español.
- Commits a nombre del dueño del repositorio, sin atribuciones.
