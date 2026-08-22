#!/usr/bin/env bash

# ==============================================================================
# Script de Inicialização - Microfrontend Outlet
# Inicializa:
#   - shellApp (Porta 4200)
#   - projA (Porta 4201)
#   - reverse-proxy (Porta 443 -> 4200)
# ==============================================================================

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Cores para logs
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${CYAN}====================================================${NC}"
echo -e "${CYAN}   🚀 Inicializando Microfrontend Outlet Suite     ${NC}"
echo -e "${CYAN}====================================================${NC}"

NODE_BIN=$(which node 2>/dev/null || true)
NPM_BIN=$(which npm 2>/dev/null || true)

if [ -z "$NODE_BIN" ]; then
  echo -e "${RED}❌ Erro: Node.js não foi encontrado no PATH.${NC}"
  exit 1
fi

echo -e "${GREEN}✓ Node detectado:${NC} $NODE_BIN ($($NODE_BIN -v))"

# 1. Instalação de dependências (se faltar node_modules ou se passado --install)
INSTALL_ALL=false
if [ "$1" == "--install" ] || [ "$1" == "-i" ]; then
  INSTALL_ALL=true
fi

install_deps() {
  local target_dir=$1
  local name=$2
  if [ "$INSTALL_ALL" = true ] || [ ! -d "$target_dir/node_modules" ]; then
    echo -e "${YELLOW}📦 Instalando dependências de $name...${NC}"
    (cd "$target_dir" && "$NPM_BIN" install)
  fi
}

install_deps "$DIR/shellApp" "shellApp"
install_deps "$DIR/projA" "projA"
install_deps "$DIR/reverse-proxy" "reverse-proxy"

# 2. Verificar permissão de porta 443 para o reverse-proxy
echo -e "\n${CYAN}🔒 Verificando permissões para a porta 443 (Reverse Proxy)...${NC}"
USE_SUDO_FOR_PROXY=false

# Testa se node tem permissão cap_net_bind_service
if ! getcap "$NODE_BIN" 2>/dev/null | grep -q 'cap_net_bind_service'; then
  echo -e "${YELLOW}⚠️  O Node não possui 'cap_net_bind_service' configurado para a porta 443.${NC}"
  echo -e "Deseja conceder permissão via setcap agora (recomendado)? [S/n] "
  read -r answer < /dev/tty || answer="s"
  if [[ "$answer" =~ ^[Nn]$ ]]; then
    echo -e "${YELLOW}Usando sudo direto para o reverse-proxy.${NC}"
    USE_SUDO_FOR_PROXY=true
  else
    echo -e "${GREEN}Executando sudo setcap...${NC}"
    sudo setcap 'cap_net_bind_service=+ep' "$NODE_BIN"
    echo -e "${GREEN}✓ Permissão concedida ao Node!${NC}"
  fi
fi

# 3. Gerenciamento de processos e cleanup no encerramento (Ctrl+C)
PIDS=()

cleanup() {
  echo -e "\n\n${YELLOW}🛑 Encerrando todos os serviços...${NC}"
  for pid in "${PIDS[@]}"; do
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  wait 2>/dev/null || true
  echo -e "${GREEN}✓ Todos os serviços foram finalizados com sucesso.${NC}"
  exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# 4. Iniciar os serviços
echo -e "\n${CYAN}====================================================${NC}"
echo -e "  🌐 ${GREEN}Shell App:${NC}       http://localhost:4200"
echo -e "  📦 ${GREEN}Proj A:${NC}          http://localhost:4201"
echo -e "  🛡️  ${GREEN}Reverse Proxy:${NC}   https://localhost (HTTPS -> 4200)"
echo -e "${CYAN}====================================================${NC}\n"

# Inicia shellApp
(cd "$DIR/shellApp" && "$NPM_BIN" start) &
PIDS+=($!)

# Inicia projA
(cd "$DIR/projA" && "$NPM_BIN" start) &
PIDS+=($!)

# Inicia reverse-proxy
if [ "$USE_SUDO_FOR_PROXY" = true ]; then
  (cd "$DIR/reverse-proxy" && sudo -E env "PATH=$PATH" "$NODE_BIN" proxy-server.js) &
  PIDS+=($!)
else
  (cd "$DIR/reverse-proxy" && "$NODE_BIN" proxy-server.js) &
  PIDS+=($!)
fi

# Aguarda todos os processos
wait
