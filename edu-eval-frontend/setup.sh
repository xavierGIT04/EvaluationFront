#!/usr/bin/env bash
# ============================================================
# EvalPro Frontend — Script de setup
# Usage: bash setup.sh
# ============================================================
set -e

GREEN='\033[0;32m'
GOLD='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo -e "${GOLD}╔══════════════════════════════════════╗${NC}"
echo -e "${GOLD}║    EvalPro Frontend — Setup          ║${NC}"
echo -e "${GOLD}╚══════════════════════════════════════╝${NC}"
echo ""

# 1. Node version check
echo -e "${BLUE}[1/5]${NC} Vérification Node.js..."
node_version=$(node -v 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1)
if [ -z "$node_version" ] || [ "$node_version" -lt 18 ]; then
  echo "❌ Node.js >= 18 requis. Installe-le via https://nodejs.org"
  exit 1
fi
echo -e "    ✅ Node.js $(node -v) détecté"

# 2. Install dependencies
echo -e "${BLUE}[2/5]${NC} Installation des dépendances (npm install)..."
npm install --silent
echo -e "    ✅ Dépendances installées"

# 3. .env.local
echo -e "${BLUE}[3/5]${NC} Configuration des variables d'environnement..."
if [ ! -f .env.local ]; then
  cp .env.development .env.local
  echo -e "    ✅ .env.local créé depuis .env.development"
else
  echo -e "    ℹ️  .env.local existe déjà — non modifié"
fi

# 4. Husky
echo -e "${BLUE}[4/5]${NC} Configuration Husky (pre-commit hooks)..."
npx husky install 2>/dev/null || true
if [ -d ".husky" ]; then
  cat > .husky/pre-commit << 'HOOK'
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"
npx lint-staged
HOOK
  chmod +x .husky/pre-commit
  echo -e "    ✅ Husky configuré"
fi

# 5. Test du build (optionnel)
echo -e "${BLUE}[5/5]${NC} Vérification TypeScript..."
npx tsc --noEmit 2>&1 | head -5 && echo -e "    ✅ TypeScript OK" || echo -e "    ⚠️  Des erreurs TS existent (normal sur les stubs)"

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  ✅ Setup terminé !                          ║${NC}"
echo -e "${GREEN}╠══════════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║  Lancer le dev server :                      ║${NC}"
echo -e "${GREEN}║    npm run dev  →  http://localhost:3000      ║${NC}"
echo -e "${GREEN}║                                              ║${NC}"
echo -e "${GREEN}║  Assurez-vous que l'API backend tourne sur   ║${NC}"
echo -e "${GREEN}║    http://localhost:8000                      ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════╝${NC}"
echo ""
