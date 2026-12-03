# 1-command local build with Docker (no local VitaSDK install required):
#   cd psvita && docker build --output type=local,dest=./out .
# Resulting file: psvita/out/IESAdrianNeiraVita.vpk

FROM vitasdk/vitasdk:latest AS builder

RUN for pkg in libmathneon vitashark mbedtls taihen; do vdpm install "$pkg" || true; done \
  && if [ ! -f "$VITASDK/arm-vita-eabi/lib/libmathneon.a" ]; then vdpm install mathneon || true; fi \
  && if [ ! -f "$VITASDK/arm-vita-eabi/lib/libvitaGL.a" ]; then \
       git clone --depth 1 https://github.com/Rinnegatamante/vitaGL.git /tmp/vitaGL \
       && make -C /tmp/vitaGL -j"$(nproc)" install \
       && rm -rf /tmp/vitaGL; \
     fi

WORKDIR /src
COPY . .

RUN USE_TLS=OFF \
  && if [ -f "$VITASDK/arm-vita-eabi/lib/libmbedtls.a" ]; then USE_TLS=ON; fi \
  && cmake -B build -DCMAKE_TOOLCHAIN_FILE="$VITASDK/share/vita.toolchain.cmake" -DUSE_MBEDTLS="$USE_TLS" -DCMAKE_BUILD_TYPE=Release \
  && cmake --build build -j"$(nproc)"

FROM scratch AS export
COPY --from=builder /src/build/IESAdrianNeiraVita.vpk /IESAdrianNeiraVita.vpk
