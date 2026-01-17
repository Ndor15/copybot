# 🤖 Polymarket Copy Trading Bot

Un bot de copy trading automatique pour Polymarket, construit avec Next.js, TypeScript et ethers.js.

## 🌟 Fonctionnalités

- ✅ **Monitoring en temps réel** : Surveille les transactions Polymarket sur la blockchain Polygon
- 🎯 **Copy trading automatique** : Copie automatiquement les trades des wallets surveillés
- ⚙️ **Configuration personnalisable** :
  - Pourcentage de copie (1-100%)
  - Montants min/max en USDC
  - Délai d'exécution configurable
  - Tolérance au slippage
- 📊 **Dashboard intuitif** : Interface moderne avec dark mode
- 📈 **Historique des trades** : Suivi complet de tous les trades détectés et copiés
- 🔒 **Sécurisé** : Gestion sécurisée des wallets via MetaMask

## 🚀 Installation

### Prérequis

- Node.js 18+
- MetaMask ou un wallet Web3 compatible
- Un compte avec USDC sur Polygon

### Étapes d'installation

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

## 📖 Utilisation

### 1. Connecter votre wallet

- Cliquez sur "Connect Wallet"
- Approuvez la connexion dans MetaMask
- Le bot vous demandera de basculer vers le réseau Polygon

### 2. Ajouter des wallets à copier

- Entrez l'adresse Ethereum du wallet à surveiller
- Optionnellement, ajoutez un surnom pour l'identifier facilement
- Cliquez sur "Add Wallet"

### 3. Configurer les paramètres

- **Copy Percentage** : Pourcentage du montant à copier (ex: 50% = copier la moitié)
- **Min/Max Amount** : Limites en USDC pour les trades
- **Execution Delay** : Délai avant de copier (0-10s)
- **Slippage Tolerance** : Tolérance au slippage (0.1-10%)

### 4. Démarrer le monitoring

- Activez "Enable Copy Trading" dans les paramètres
- Cliquez sur "Start Monitoring"
- Le bot commence à surveiller les wallets activés

### 5. Surveiller l'activité

- Les trades détectés apparaissent dans l'historique
- Les statuts indiquent : DETECTED → COPYING → COMPLETED ou FAILED
- Les transactions sont visibles sur Polygonscan

## 🏗️ Architecture

```
/copybot
├── app/
│   ├── page.tsx              # Page principale
│   └── layout.tsx            # Layout global
├── components/
│   ├── WalletInput.tsx       # Formulaire d'ajout de wallet
│   ├── WalletList.tsx        # Liste des wallets surveillés
│   ├── SettingsPanel.tsx     # Panneau de configuration
│   ├── TradeHistory.tsx      # Historique des trades
│   ├── MonitoringStatus.tsx  # Statut du monitoring
│   └── WalletConnect.tsx     # Connexion wallet
├── lib/
│   ├── types.ts              # Types TypeScript
│   ├── constants.ts          # Constantes et adresses
│   ├── polymarket-monitor.ts # Service de monitoring
│   ├── trade-executor.ts     # Exécution des trades
│   └── hooks/
│       └── useCopyBot.ts     # Hook principal
└── package.json
```

## 🔧 Technologies utilisées

- **Next.js 16** : Framework React avec App Router
- **TypeScript** : Typage statique
- **ethers.js v6** : Interaction avec la blockchain
- **Tailwind CSS** : Styling
- **Polygon** : Réseau blockchain pour Polymarket

## ⚠️ Important

### Mode Simulation

Par défaut, le bot fonctionne en **mode simulation** pour des raisons de sécurité. Pour activer l'exécution réelle :

1. Vous devez intégrer l'API Polymarket pour récupérer les ordres du carnet
2. Modifier le fichier `lib/trade-executor.ts`
3. Implémenter la logique d'exécution réelle

### Sécurité

- ⚠️ Ne jamais partager votre clé privée
- ⚠️ Testez toujours avec de petits montants d'abord
- ⚠️ Le copy trading comporte des risques financiers
- ⚠️ Assurez-vous de comprendre les trades que vous copiez

### Polygon Network

Le bot surveille les transactions sur **Polygon Mainnet** :
- RPC: `https://polygon-rpc.com`
- Chain ID: 137
- Explorer: `https://polygonscan.com`

## 📊 Adresses des contrats Polymarket

- **CTF Exchange**: `0x4D97DCd97eC945f40cF65F87097ACe5EA0476045`
- **USDC**: `0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174`

## 🤝 Contribuer

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

## 📄 Licence

MIT

## 🔗 Ressources

- [Documentation Polymarket](https://docs.polymarket.com/)
- [Polygon Documentation](https://docs.polygon.technology/)
- [ethers.js Documentation](https://docs.ethers.org/)
- [Next.js Documentation](https://nextjs.org/docs)

## 💡 Améliorations futures

- [ ] Intégration complète de l'API Polymarket
- [ ] Support pour plusieurs réseaux
- [ ] Notifications push pour les trades
- [ ] Backtesting des stratégies
- [ ] Export des données en CSV
- [ ] Filtrage par marché/catégorie
- [ ] Stop-loss et take-profit automatiques
- [ ] Mode paper trading (simulation complète)

---

**Disclaimer**: Ce bot est fourni à des fins éducatives. L'utilisation de ce bot comporte des risques financiers. Utilisez-le à vos propres risques.
