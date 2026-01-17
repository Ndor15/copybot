import Database from 'better-sqlite3';
import { join } from 'path';

const db = new Database(join(process.cwd(), 'copybot.db'));

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS tracked_wallets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT NOT NULL UNIQUE,
    label TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS copied_trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    wallet_address TEXT NOT NULL,
    market_id TEXT NOT NULL,
    outcome TEXT NOT NULL,
    side TEXT NOT NULL,
    original_size REAL NOT NULL,
    original_price REAL NOT NULL,
    copied_size REAL,
    copied_price REAL,
    original_tx_hash TEXT,
    copied_tx_hash TEXT,
    status TEXT DEFAULT 'pending',
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    executed_at DATETIME,
    FOREIGN KEY (wallet_address) REFERENCES tracked_wallets(address)
  );

  CREATE INDEX IF NOT EXISTS idx_wallet_address ON copied_trades(wallet_address);
  CREATE INDEX IF NOT EXISTS idx_status ON copied_trades(status);
  CREATE INDEX IF NOT EXISTS idx_created_at ON copied_trades(created_at);
`);

export interface TrackedWallet {
  id: number;
  address: string;
  label: string | null;
  is_active: number;
  created_at: string;
}

export interface CopiedTrade {
  id: number;
  wallet_address: string;
  market_id: string;
  outcome: string;
  side: string;
  original_size: number;
  original_price: number;
  copied_size: number | null;
  copied_price: number | null;
  original_tx_hash: string | null;
  copied_tx_hash: string | null;
  status: 'pending' | 'copying' | 'success' | 'failed';
  error_message: string | null;
  created_at: string;
  executed_at: string | null;
}

// Wallet operations
export const walletOps = {
  getAll: (): TrackedWallet[] => {
    return db.prepare('SELECT * FROM tracked_wallets ORDER BY created_at DESC').all() as TrackedWallet[];
  },

  getActive: (): TrackedWallet[] => {
    return db.prepare('SELECT * FROM tracked_wallets WHERE is_active = 1').all() as TrackedWallet[];
  },

  add: (address: string, label?: string): TrackedWallet => {
    const stmt = db.prepare('INSERT INTO tracked_wallets (address, label) VALUES (?, ?)');
    const result = stmt.run(address.toLowerCase(), label || null);
    return walletOps.getById(result.lastInsertRowid as number)!;
  },

  getById: (id: number): TrackedWallet | null => {
    return db.prepare('SELECT * FROM tracked_wallets WHERE id = ?').get(id) as TrackedWallet | null;
  },

  getByAddress: (address: string): TrackedWallet | null => {
    return db.prepare('SELECT * FROM tracked_wallets WHERE address = ?').get(address.toLowerCase()) as TrackedWallet | null;
  },

  remove: (id: number): void => {
    db.prepare('DELETE FROM tracked_wallets WHERE id = ?').run(id);
  },

  toggle: (id: number): void => {
    db.prepare('UPDATE tracked_wallets SET is_active = 1 - is_active WHERE id = ?').run(id);
  },
};

// Trade operations
export const tradeOps = {
  create: (trade: Omit<CopiedTrade, 'id' | 'created_at'>): CopiedTrade => {
    const stmt = db.prepare(`
      INSERT INTO copied_trades (
        wallet_address, market_id, outcome, side, original_size, original_price,
        copied_size, copied_price, original_tx_hash, copied_tx_hash, status, error_message, executed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      trade.wallet_address.toLowerCase(),
      trade.market_id,
      trade.outcome,
      trade.side,
      trade.original_size,
      trade.original_price,
      trade.copied_size,
      trade.copied_price,
      trade.original_tx_hash,
      trade.copied_tx_hash,
      trade.status,
      trade.error_message,
      trade.executed_at
    );

    return tradeOps.getById(result.lastInsertRowid as number)!;
  },

  getById: (id: number): CopiedTrade | null => {
    return db.prepare('SELECT * FROM copied_trades WHERE id = ?').get(id) as CopiedTrade | null;
  },

  getRecent: (limit: number = 50): CopiedTrade[] => {
    return db.prepare('SELECT * FROM copied_trades ORDER BY created_at DESC LIMIT ?').all(limit) as CopiedTrade[];
  },

  updateStatus: (id: number, status: CopiedTrade['status'], errorMessage?: string): void => {
    const stmt = db.prepare('UPDATE copied_trades SET status = ?, error_message = ?, executed_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(status, errorMessage || null, id);
  },

  updateCopied: (id: number, copiedSize: number, copiedPrice: number, txHash: string): void => {
    const stmt = db.prepare('UPDATE copied_trades SET copied_size = ?, copied_price = ?, copied_tx_hash = ?, status = ?, executed_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(copiedSize, copiedPrice, txHash, 'success', id);
  },
};

export default db;
