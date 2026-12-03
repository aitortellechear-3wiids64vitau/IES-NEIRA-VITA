#!/usr/bin/env bash
set -euo pipefail

# Build script for IES ADRIAN NEIRA - PS Vita Port (.vpk)
# Requires VitaSDK ($VITASDK) + vitaGL installed (and optionally mbedtls via vdpm for wss://).

if [ -z "${VITASDK:-}" ]; then
  echo "ERROR: VITASDK no está definido. Exporta VITASDK=/usr/local/vitasdk antes de compilar."
  exit 1
fi

USE_TLS="${1:-OFF}"

rm -rf build
cmake -B build -DUSE_MBEDTLS="${USE_TLS}"
cmake --build build -j"$(nproc 2>/dev/null || echo 4)"

echo ""
echo "Listo: build/IESAdrianNeiraVita.vpk"
echo "Instálalo en tu PS Vita con VitaShell."
