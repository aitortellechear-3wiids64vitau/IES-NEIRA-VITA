# 1-command local build with Docker (no local VitaSDK install required):
#   cd psvita && docker build --output type=local,dest=./out .
# Resulting file: psvita/out/IESAdrianNeiraVita.vpk

FROM vitasdk/vitasdk:latest AS builder

RUN vdpm install libmathneon vitaShaRK mbedtls \
  && git clone --depth 1 https://github.com/Rinnegatamante/vitaGL.git /tmp/vitaGL \
  && make -C /tmp/vitaGL -j"$(nproc)" install \
  && rm -rf /tmp/vitaGL

WORKDIR /src
COPY . .

RUN cmake -B build -DUSE_MBEDTLS=ON -DCMAKE_BUILD_TYPE=Release \
  && cmake --build build -j"$(nproc)"

FROM scratch AS export
COPY --from=builder /src/build/IESAdrianNeiraVita.vpk /IESAdrianNeiraVita.vpk
