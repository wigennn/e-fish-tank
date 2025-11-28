// server/models/Fish.js
const { getDatabase, saveDatabase } = require('../db/database')

// 计算剩余天数
function calculateDaysLeft(energy) {
  const hoursLeft = Math.floor(energy)
  return Math.ceil(hoursLeft / 24)
}

// 检查是否可以升级
function checkCanUpgrade(fish) {
  const newLevel = Math.floor(fish.totalEnergy / 100) + 1
  if (newLevel > fish.level) {
    const newMaxEnergy = 72 + (newLevel - 1) * 24
    return { canUpgrade: true, newLevel, newMaxEnergy }
  }
  return { canUpgrade: false }
}

// 减少体力
function consumeEnergy(fish, amount) {
  const db = getDatabase()
  const newEnergy = Math.max(0, fish.energy - amount)
  const daysLeft = calculateDaysLeft(newEnergy)
  const isAlive = newEnergy > 0 ? 1 : 0
  
  const stmt = db.prepare(`
    UPDATE fish 
    SET energy = $energy, daysLeft = $daysLeft, isAlive = $isAlive, updatedAt = CURRENT_TIMESTAMP
    WHERE id = $id
  `)
  stmt.run({
    $id: fish.id,
    $energy: newEnergy,
    $daysLeft: daysLeft,
    $isAlive: isAlive
  })
  stmt.free()
  saveDatabase()
  
  return { ...fish, energy: newEnergy, daysLeft, isAlive: isAlive === 1 }
}

// 增加体力
function addEnergy(fish, amount) {
  const db = getDatabase()
  const upgradeInfo = checkCanUpgrade(fish)
  let newLevel = fish.level
  let newMaxEnergy = fish.maxEnergy
  let newTotalEnergy = fish.totalEnergy + amount
  
  if (upgradeInfo.canUpgrade) {
    newLevel = upgradeInfo.newLevel
    newMaxEnergy = upgradeInfo.newMaxEnergy
  }
  
  const newEnergy = Math.min(newMaxEnergy, fish.energy + amount)
  const daysLeft = calculateDaysLeft(newEnergy)
  
  const stmt = db.prepare(`
    UPDATE fish 
    SET energy = $energy, maxEnergy = $maxEnergy, totalEnergy = $totalEnergy, level = $level, daysLeft = $daysLeft, updatedAt = CURRENT_TIMESTAMP
    WHERE id = $id
  `)
  stmt.run({
    $id: fish.id,
    $energy: newEnergy,
    $maxEnergy: newMaxEnergy,
    $totalEnergy: newTotalEnergy,
    $level: newLevel,
    $daysLeft: daysLeft
  })
  stmt.free()
  saveDatabase()
  
  return { ...fish, energy: newEnergy, maxEnergy: newMaxEnergy, totalEnergy: newTotalEnergy, level: newLevel, daysLeft }
}

class Fish {
  static find(condition = {}) {
    const db = getDatabase()
    let query = 'SELECT * FROM fish'
    const conditions = []
    const params = {}
    
    if (condition.isAlive !== undefined) {
      conditions.push('isAlive = $isAlive')
      params.$isAlive = condition.isAlive ? 1 : 0
    }
    
    if (condition.ownerId !== undefined) {
      conditions.push('ownerId = $ownerId')
      params.$ownerId = condition.ownerId
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ')
    }
    
    if (condition.sort) {
      query += ' ORDER BY ' + condition.sort
    } else {
      query += ' ORDER BY createdAt DESC'
    }
    
    if (condition.limit) {
      query += ' LIMIT $limit'
      params.$limit = condition.limit
    }
    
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
    const stmt = db.prepare('SELECT * FROM fish WHERE id = $id')
    stmt.bind({ $id: id })
    const result = stmt.getAsObject()
    stmt.free()
    return result.id ? result : null
  }

  static findOne(condition) {
    const db = getDatabase()
    const keys = Object.keys(condition)
    if (keys.length === 0) return null
    
    let query = 'SELECT * FROM fish WHERE '
    const conditions = []
    const params = {}
    
    keys.forEach(key => {
      if (key === '_id') {
        conditions.push('id = $id')
        params.$id = condition[key]
      } else if (key === 'id') {
        conditions.push('id = $id')
        params.$id = condition[key]
      } else {
        conditions.push(`${key} = $${key}`)
        params[`$${key}`] = condition[key]
      }
    })
    
    query += conditions.join(' AND ')
    const stmt = db.prepare(query)
    stmt.bind(params)
    const result = stmt.getAsObject()
    stmt.free()
    return result.id ? result : null
  }

  static create(data) {
    const db = getDatabase()
    const stmt = db.prepare(`
      INSERT INTO fish (ownerId, name, imageUrl, level, energy, maxEnergy, totalEnergy, daysLeft, isAlive)
      VALUES ($ownerId, $name, $imageUrl, $level, $energy, $maxEnergy, $totalEnergy, $daysLeft, $isAlive)
    `)
    stmt.run({
      $ownerId: data.ownerId,
      $name: data.name || '未命名小鱼',
      $imageUrl: data.imageUrl,
      $level: data.level || 1,
      $energy: data.energy || 72,
      $maxEnergy: data.maxEnergy || 72,
      $totalEnergy: data.totalEnergy || 72,
      $daysLeft: data.daysLeft || 3,
      $isAlive: data.isAlive !== undefined ? (data.isAlive ? 1 : 0) : 1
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
    
    updates.push('updatedAt = CURRENT_TIMESTAMP')
    
    const stmt = db.prepare(`UPDATE fish SET ${updates.join(', ')} WHERE id = $id`)
    stmt.run(params)
    stmt.free()
    saveDatabase()
    
    return this.findById(id)
  }

  // 静态方法：计算剩余天数
  static calculateDaysLeft(fish) {
    const daysLeft = calculateDaysLeft(fish.energy)
    if (fish.daysLeft !== daysLeft) {
      this.update(fish.id, { daysLeft })
    }
    return daysLeft
  }

  // 静态方法：检查并升级
  static checkCanUpgrade(fish) {
    const upgradeInfo = checkCanUpgrade(fish)
    if (upgradeInfo.canUpgrade) {
      this.update(fish.id, {
        level: upgradeInfo.newLevel,
        maxEnergy: upgradeInfo.newMaxEnergy
      })
      return true
    }
    return false
  }

  // 静态方法：消耗体力
  static consumeEnergy(fish, amount) {
    return consumeEnergy(fish, amount)
  }

  // 静态方法：增加体力
  static addEnergy(fish, amount) {
    return addEnergy(fish, amount)
  }

  // 获取鱼及其主人信息
  static findWithOwner(condition = {}) {
    const db = getDatabase()
    let query = `
      SELECT 
        f.*,
        u.nickName as ownerName,
        u.avatarUrl as ownerAvatarUrl
      FROM fish f
      LEFT JOIN users u ON f.ownerId = u.id
      WHERE 1=1
    `
    const params = {}
    
    if (condition.isAlive !== undefined) {
      query += ' AND f.isAlive = $isAlive'
      params.$isAlive = condition.isAlive ? 1 : 0
    }
    
    if (condition.ownerId !== undefined) {
      query += ' AND f.ownerId = $ownerId'
      params.$ownerId = condition.ownerId
    }
    
    query += ' ORDER BY f.createdAt DESC'
    
    if (condition.limit) {
      query += ' LIMIT $limit'
      params.$limit = condition.limit
    }
    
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
}

module.exports = Fish
