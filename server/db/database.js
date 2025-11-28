// server/db/database.js
const initSqlJs = require('sql.js')
const fs = require('fs')
const path = require('path')

let db = null
let SQL = null

// 初始化数据库
async function initDatabase() {
  try {
    if (!SQL) {
      SQL = await initSqlJs()
    }
    
    const dbPath = path.join(__dirname, '..', 'database.db')
    const dbDir = path.dirname(dbPath)
    
    // 确保目录存在
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }
    
    // 如果数据库文件存在，加载它
    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath)
      db = new SQL.Database(buffer)
      console.log('SQLite database loaded from file')
    } else {
      // 创建新数据库
      db = new SQL.Database()
      createTables()
      saveDatabase()
      console.log('SQLite database created')
    }
    
    console.log('SQLite database initialized successfully')
    return true
  } catch (error) {
    console.error('Database initialization error:', error)
    throw error
  }
}

// 创建表
function createTables() {
  // 创建用户表
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      openId TEXT UNIQUE NOT NULL,
      nickName TEXT DEFAULT '未命名用户',
      avatarUrl TEXT DEFAULT '',
      totalRecharge REAL DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // 创建鱼表
  db.run(`
    CREATE TABLE IF NOT EXISTS fish (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ownerId INTEGER NOT NULL,
      name TEXT DEFAULT '未命名小鱼',
      imageUrl TEXT NOT NULL,
      level INTEGER DEFAULT 1,
      energy REAL DEFAULT 72,
      maxEnergy REAL DEFAULT 72,
      totalEnergy REAL DEFAULT 72,
      daysLeft INTEGER DEFAULT 3,
      isAlive INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ownerId) REFERENCES users(id) ON DELETE CASCADE
    )
  `)

  // 创建交易表
  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      fishId INTEGER NOT NULL,
      amount REAL NOT NULL,
      energyAdded REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      transactionId TEXT UNIQUE,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (fishId) REFERENCES fish(id) ON DELETE CASCADE
    )
  `)

  // 创建索引
  db.run(`CREATE INDEX IF NOT EXISTS idx_fish_owner ON fish(ownerId)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_fish_alive ON fish(isAlive)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_transaction_user ON transactions(userId)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_transaction_fish ON transactions(fishId)`)
}

// 保存数据库到文件
function saveDatabase() {
  try {
    const dbPath = path.join(__dirname, '..', 'database.db')
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  } catch (error) {
    console.error('Error saving database:', error)
  }
}

// 获取数据库实例（同步版本，用于紧急情况）
async function getDatabaseSync() {
  if (!db) {
    if (!SQL) {
      SQL = await initSqlJs()
    }
    const dbPath = path.join(__dirname, '..', 'database.db')
    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath)
      db = new SQL.Database(buffer)
    } else {
      db = new SQL.Database()
      createTables()
      saveDatabase()
    }
  }
  return db
}

// 获取数据库实例
function getDatabase() {
  if (!db) {
    // 如果数据库文件存在，尝试同步加载
    const dbPath = path.join(__dirname, '..', 'database.db')
    if (fs.existsSync(dbPath) && SQL) {
      try {
        const buffer = fs.readFileSync(dbPath)
        db = new SQL.Database(buffer)
        console.log('Database loaded on demand')
      } catch (error) {
        console.error('Failed to load database on demand:', error)
        throw new Error('Database not initialized. Please wait for initialization to complete.')
      }
    } else {
      throw new Error('Database not initialized. Call initDatabase() first.')
    }
  }
  return db
}

// 初始化数据库（异步，不阻塞）
let initPromise = null
function ensureInit() {
  if (!initPromise) {
    initPromise = initDatabase().catch(err => {
      console.error('Database init failed, will retry:', err)
      initPromise = null
      return false
    })
  }
  return initPromise
}

// 立即开始初始化
ensureInit()

// 定期保存数据库（每30秒）
setInterval(() => {
  if (db) {
    saveDatabase()
  }
}, 30000)

// 进程退出时保存数据库
process.on('SIGINT', () => {
  if (db) {
    saveDatabase()
    process.exit(0)
  }
})

process.on('SIGTERM', () => {
  if (db) {
    saveDatabase()
    process.exit(0)
  }
})

module.exports = {
  getDatabase,
  initDatabase,
  saveDatabase
}
