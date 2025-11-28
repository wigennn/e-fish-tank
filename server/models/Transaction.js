// server/models/Transaction.js
const { getDatabase, saveDatabase } = require('../db/database')

class Transaction {
  static find(condition = {}) {
    const db = getDatabase()
    let query = 'SELECT * FROM transactions'
    const conditions = []
    const params = {}
    
    if (condition.userId !== undefined) {
      conditions.push('userId = $userId')
      params.$userId = condition.userId
    }
    
    if (condition.status !== undefined) {
      conditions.push('status = $status')
      params.$status = condition.status
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ')
    }
    
    query += ' ORDER BY createdAt DESC'
    const stmt = db.prepare(query)
    if (Object.keys(params).length > 0) {
      stmt.bind(params)
    }
    const results = []
    while (stmt.step()) {
      results.push(stmt.getAsObject())
    }
    stmt.free()
    return results
  }

  static findById(id) {
    const db = getDatabase()
    const stmt = db.prepare('SELECT * FROM transactions WHERE id = $id')
    stmt.bind({ $id: id })
    const result = stmt.getAsObject()
    stmt.free()
    return result.id ? result : null
  }

  static create(data) {
    const db = getDatabase()
    const stmt = db.prepare(`
      INSERT INTO transactions (userId, fishId, amount, energyAdded, status, transactionId)
      VALUES ($userId, $fishId, $amount, $energyAdded, $status, $transactionId)
    `)
    stmt.run({
      $userId: data.userId,
      $fishId: data.fishId,
      $amount: data.amount,
      $energyAdded: data.energyAdded,
      $status: data.status || 'pending',
      $transactionId: data.transactionId
    })
    stmt.free()
    const result = db.exec('SELECT last_insert_rowid() as id')
    const lastId = result[0].values[0][0]
    saveDatabase()
    return this.findById(lastId)
  }

  static update(id, data) {
    const db = getDatabase()
    const updates = []
    const params = { $id: id }
    
    Object.keys(data).forEach(key => {
      if (key !== 'id' && key !== '_id') {
        updates.push(`${key} = $${key}`)
        params[`$${key}`] = data[key]
      }
    })
    
    if (updates.length === 0) return this.findById(id)
    
    const stmt = db.prepare(`UPDATE transactions SET ${updates.join(', ')} WHERE id = $id`)
    stmt.run(params)
    stmt.free()
    saveDatabase()
    
    return this.findById(id)
  }
}

module.exports = Transaction
