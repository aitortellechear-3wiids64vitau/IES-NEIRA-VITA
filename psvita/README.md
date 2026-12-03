# IES ADRIAN NEIRA: Director de Instituto — Port Nativo PS Vita (Cross-Play Web)

Port nativo en C++17 para **PS Vita** usando **VitaSDK + vitaGL** con **multijugador Cross-Play en tiempo real** totalmente compatible con los jugadores de la versión **Web**.

## Características incluidas en el port de PS Vita
- **Mismo mundo y coordenadas 1:1** que la versión Web:
  - Edificio principal de **20 plantas** con ascensor central (`-2.6, 5.2`) y Mega Despacho de Dirección.
  - **Gran Estadio Principal**, **Pabellón de Espectáculos**, **Piscina Olímpica + 7 Piscinas**, **Gimnasio Gigante 10×**, **Centro de Misiones**, **Pista de Atletismo**, **Mega Parking 7×** y **Parque de Atracciones 7× (NeiraLand)** con noria animada, torre de caída y montaña rusa.
  - **Coche VIP del Director conducible** con las mismas físicas arcade (`stepCarPhysics`).
- **Partes disciplinarios con pantalla táctil:** dibuja tu firma directamente con el dedo en la pantalla táctil delantera de la PS Vita, elige gravedad y sanción, y envíalo en directo a la sala compartida.
- **Cross-Play Web + PS Vita (`/ws`):**
  - Los jugadores de PS Vita y los de navegador comparten la **misma sala privada (código de 6 caracteres, hasta 10 directores)**, posición 3D en tiempo real, avatares personalizados, chat de sala, reloj escolar y partes disciplinarios sincronizados.
  - Los jugadores Web verán la etiqueta `[PS Vita]` sobre tu avatar 3D y en la lista de directores.

## Controles en PS Vita
- **Joystick Izquierdo / Cruceta:** Moverse (o acelerar/girar en coche)
- **Joystick Derecho:** Mirar / girar cámara
- **L:** Esprintar (o freno de mano en coche)
- **R:** Saltar / Turbo en coche
- **× (Cruz):** Interactuar / Entrar al coche / Confirmar
- **△ (Triángulo):** Abrir / cerrar Despacho de Partes
- **□ (Cuadrado):** Ascensor (20 plantas)
- **○ (Círculo):** Mapa y teletransporte rápido / Volver
- **SELECT:** Abrir teclado PS Vita para enviar mensaje al chat
- **START:** Pausa / Configuración Cross-Play
- **Pantalla táctil:** Firmar partes y pulsar botones en pantalla

## Cómo conseguir el `.vpk` (de más fácil a avanzado)

### Opción 1 (La más fácil, sin instalar nada en tu PC): GitHub Actions en la nube
1. En Google AI Studio, exporta/guarda el proyecto en un repositorio de **GitHub**.
2. En tu repositorio de GitHub, entra en la pestaña **Actions** → **Compilar PS Vita VPK (IES ADRIAN NEIRA)** → pulsa **Run workflow** (o se compila solo al subir cambios en `psvita/`).
3. Al terminar (~1-2 min), descarga el archivo **`IESAdrianNeiraVita-vpk`** desde la sección **Artifacts**. ¡Ya tienes el `.vpk` listo con soporte `ws://` y `wss://`!

### Opción 2 (1 solo comando en PC si tienes Docker Desktop)
```bash
cd psvita
docker build --output type=local,dest=./out .
```
Esto genera directamente `psvita/out/IESAdrianNeiraVita.vpk` sin instalar VitaSDK manualmente.

### Opción 3 (Compilar manualmente en PC con VitaSDK)
Necesitas tener instalado **VitaSDK** y **vitaGL** en tu PC (Linux / macOS / WSL2):

1. Para red local (`ws://IP_DE_TU_PC:3000/ws`):
```bash
cd psvita
chmod +x build.sh
./build.sh OFF
```

2. Con soporte HTTPS/WSS (`wss://tu-app.run.app/ws` por Internet), instala `mbedtls` (`vdpm install mbedtls`) y ejecuta:
```bash
cd psvita
./build.sh ON
```

Esto generará `build/IESAdrianNeiraVita.vpk` para instalarlo con VitaShell en tu PS Vita.

## Cómo jugar Cross-Play con jugadores Web
1. Inicia una sala privada desde la **Web** (o desde la **PS Vita**).
2. En la PS Vita, entra en **Multijugador Cross-Play**, introduce la dirección del servidor (por ejemplo `ws://192.168.1.50:3000/ws` en tu Wi-Fi local, o `wss://TU-DOMINIO/ws` si compilaste con `USE_MBEDTLS=ON`) y el **código de 6 letras** de la sala.
3. ¡Listo! Verás a los directores de navegador moviéndose en 3D y podrás chatear y firmar partes juntos.
