cmake_minimum_required(VERSION 3.12)

if(NOT DEFINED CMAKE_TOOLCHAIN_FILE)
  if(DEFINED ENV{VITASDK})
    set(CMAKE_TOOLCHAIN_FILE "$ENV{VITASDK}/share/vita.toolchain.cmake" CACHE PATH "toolchain file")
  else()
    message(FATAL_ERROR "Please define VITASDK to point to your VitaSDK path!")
  endif()
endif()

project(IESAdrianNeiraVita C CXX)
include("${VITASDK}/share/vita.cmake" REQUIRED)

set(VITA_APP_NAME "IES ADRIAN NEIRA")
set(VITA_TITLEID  "NEIR00001")
set(VITA_VERSION  "01.00")

option(USE_MBEDTLS "Enable TLS (wss://) via mbedtls from vdpm" OFF)

set(CMAKE_C_FLAGS "${CMAKE_C_FLAGS} -O2 -Wall -Wextra")
set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -std=c++17 -O2 -Wall -Wextra -fno-exceptions -fno-rtti")

add_executable(${PROJECT_NAME}
  src/main.cpp
  src/world_layout.cpp
  src/incidents_data.cpp
  src/json_mini.cpp
  src/net_ws.cpp
  src/renderer_vgl.cpp
)

if(USE_MBEDTLS)
  target_compile_definitions(${PROJECT_NAME} PRIVATE USE_MBEDTLS=1)
endif()

target_link_libraries(${PROJECT_NAME}
  vitaGL
  vitashark
  SceShaccCg_stub
  SceShaccCgExt
  taihen_stub
  SceKernelDmacMgr_stub
  SceGxm_stub
  SceDisplay_stub
  SceCtrl_stub
  SceTouch_stub
  SceNet_stub
  SceNetCtl_stub
  SceSysmodule_stub
  SceIme_stub
  SceAppUtil_stub
  SceAppMgr_stub
  SceCommonDialog_stub
  SceAudio_stub
  SceRtc_stub
  mathneon
  m
)

if(USE_MBEDTLS)
  target_link_libraries(${PROJECT_NAME}
    mbedtls
    mbedx509
    mbedcrypto
  )
endif()

# Keep pthread after all static libraries that reference its mutex functions.
# Pull the Vita pthread archive in whole so libstdc++/mbedTLS thread symbols resolve.
target_link_libraries(${PROJECT_NAME}
  -Wl,--whole-archive
  pthread
  -Wl,--no-whole-archive
)

vita_create_self(${PROJECT_NAME}.self ${PROJECT_NAME} UNSAFE)

set(VITA_VPK_ASSETS "")
if(EXISTS "${CMAKE_SOURCE_DIR}/sce_sys/icon0.png")
  list(APPEND VITA_VPK_ASSETS FILE sce_sys/icon0.png sce_sys/icon0.png)
endif()
if(EXISTS "${CMAKE_SOURCE_DIR}/sce_sys/livearea/contents/bg.png")
  list(APPEND VITA_VPK_ASSETS FILE sce_sys/livearea/contents/bg.png sce_sys/livearea/contents/bg.png)
endif()
if(EXISTS "${CMAKE_SOURCE_DIR}/sce_sys/livearea/contents/startup.png")
  list(APPEND VITA_VPK_ASSETS FILE sce_sys/livearea/contents/startup.png sce_sys/livearea/contents/startup.png)
endif()
if(EXISTS "${CMAKE_SOURCE_DIR}/sce_sys/livearea/contents/template.xml")
  list(APPEND VITA_VPK_ASSETS FILE sce_sys/livearea/contents/template.xml sce_sys/livearea/contents/template.xml)
endif()

vita_create_vpk(${PROJECT_NAME}.vpk ${VITA_TITLEID} ${PROJECT_NAME}.self
  VERSION ${VITA_VERSION}
  NAME ${VITA_APP_NAME}
  ${VITA_VPK_ASSETS}
)
