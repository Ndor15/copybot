# Polymarket Copy Trading Bot

A fully functional copy trading bot for Polymarket that automatically replicates trades from specified wallet addresses in near real-time.

## Features

- **Real-time Trade Monitoring**: Checks for new trades every 5 seconds
- **Automatic Trade Replication**: Copies trades with the same size and price
- **Multi-Wallet Tracking**: Track multiple wallet addresses simultaneously
- **Web Dashboard**: Beautiful UI to manage wallets and view trade history
- **SQLite Database**: Persistent storage of tracked wallets and trade history
- **Status Tracking**: Monitor the status of each copied trade (pending, copying, success, failed)

## Prerequisites

- Node.js 18+ installed
- A wallet with USDC on Polygon network for executing trades
- Private key of the trading wallet

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd copybot
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Configuration

### 1. Configure Your Trading Wallet

1. Navigate to the "Configuration" tab
2. Enter your wallet's private key (the wallet that will execute the copy trades)
3. Click "Save Configuration"

**Important**: Your private key is only stored in memory and never saved to disk. You'll need to re-enter it each time you restart the application.

### 2. Add Wallets to Track

1. Go to the "Tracked Wallets" tab
2. Enter the Ethereum address of a Polymarket trader you want to copy
3. Optionally add a label (e.g., "Top Trader")
4. Click "Add Wallet"

You can add multiple wallets and pause/resume tracking for each one individually.

### 3. Start Monitoring

Click the "Start Monitor" button in the monitor control panel. The bot will:
- Check for new trades every 5 seconds
- Automatically copy detected trades
- Display trade history in real-time

## How It Works

1. **Wallet Monitoring**: The bot periodically queries the Polymarket CLOB API for recent trades from tracked wallets
2. **Trade Detection**: When a new trade is detected, it's recorded in the database
3. **Trade Execution**: The bot immediately places an identical order using your configured wallet
4. **Status Tracking**: Each trade's status is tracked (copying → success/failed)

## Project Structure

```
copybot/
├── app/
│   ├── api/              # API routes
│   │   ├── config/       # Configuration endpoint
│   │   ├── monitor/      # Monitor control endpoint
│   │   ├── trades/       # Trade history endpoint
│   │   └── wallets/      # Wallet management endpoints
│   ├── page.tsx          # Main dashboard page
│   └── layout.tsx        # Root layout
├── components/
│   ├── ConfigPanel.tsx   # Configuration UI
│   ├── MonitorControl.tsx # Monitor control UI
│   ├── TradeHistory.tsx  # Trade history UI
│   └── WalletManager.tsx # Wallet management UI
├── lib/
│   ├── db.ts             # Database operations
│   ├── monitor.ts        # Wallet monitoring service
│   └── polymarket.ts     # Polymarket API integration
└── copybot.db            # SQLite database (auto-created)
```

## Database Schema

### tracked_wallets
- `id`: Primary key
- `address`: Ethereum address (unique)
- `label`: Optional label
- `is_active`: Active status (1/0)
- `created_at`: Timestamp

### copied_trades
- `id`: Primary key
- `wallet_address`: Source wallet
- `market_id`: Polymarket market ID
- `outcome`: Trade outcome
- `side`: BUY or SELL
- `original_size`: Original trade size
- `original_price`: Original trade price
- `copied_size`: Copied trade size
- `copied_price`: Copied trade price
- `original_tx_hash`: Source transaction hash
- `copied_tx_hash`: Copy transaction hash
- `status`: pending/copying/success/failed
- `error_message`: Error details (if failed)
- `created_at`: Timestamp
- `executed_at`: Execution timestamp

## API Endpoints

### Wallets
- `GET /api/wallets` - Get all tracked wallets
- `POST /api/wallets` - Add a new wallet
- `DELETE /api/wallets/[id]` - Remove a wallet
- `PATCH /api/wallets/[id]` - Toggle wallet active status

### Trades
- `GET /api/trades` - Get trade history (limit parameter)

### Monitor
- `GET /api/monitor` - Get monitor status
- `POST /api/monitor` - Start/stop monitor or set interval

### Configuration
- `POST /api/config` - Configure trading wallet private key

## Important Notes

- **Funds Required**: Your trading wallet must have sufficient USDC balance on Polygon
- **Gas Fees**: Ensure you have MATIC for gas fees
- **Security**: Never share your private key or commit it to version control
- **Testing**: Always test with small amounts first
- **Network Delays**: Execution timing may vary due to network conditions
- **Rate Limits**: The Polymarket API may have rate limits

## Production Deployment

For production deployment:

1. Build the application:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

3. Consider using a process manager like PM2:
```bash
npm install -g pm2
pm2 start npm --name "copybot" -- start
```

## Troubleshooting

### Bot not copying trades
- Verify your private key is correctly configured
- Check that you have sufficient USDC balance
- Ensure the monitor is started
- Check the trade history for error messages

### "CLOB client not initialized" error
- Configure your private key in the Configuration tab

### Database errors
- Ensure the application has write permissions in the directory
- Delete `copybot.db` to reset the database (will lose history)

## Security Considerations

- Private keys are stored in memory only
- The database does not contain sensitive information
- Use HTTPS in production
- Consider using environment variables for configuration in production
- Implement rate limiting for API endpoints in production

## License

MIT

## Disclaimer

This bot is for educational purposes. Use at your own risk. Trading cryptocurrencies involves substantial risk of loss. The authors are not responsible for any financial losses.
