// server/models/User.js
const { getDatabase } = require('../db/database')

class User {
  static findOne(condition) {
    const db = getDatabase()
    const keys = Object.keys(condition)
    if (keys.length === 0) return null
    
    const key = keys[0]
    const value = condition[key]
    
    if (key === 'openId') {
      const stmt = db.prepare('SELECT * FROM users WHERE openId = $openId')
      stmt.bind({ $openId: value })
      const result = stmt.getAsObject()
      stmt.free()
      return result.id ? result : null
    } else if (key === '_id' || key === 'id') {
      const stmt = db.prepare('SELECT * FROM users WHERE id = $id')
      stmt.bind({ $id: value })
      const result = stmt.getAsObject()
      stmt.free()
      return result.id ? result : null
    }
    return null
  }

  static findById(id) {
    const db = getDatabase()
    const stmt = db.prepare('SELECT * FROM users WHERE id = $id')
    stmt.bind({ $id: id })
    const result = stmt.getAsObject()
    stmt.free()
    return result.id ? result : null
  }

  static create(data) {
    try {
      const db = getDatabase()
      const stmt = db.prepare(`
        INSERT INTO users (openId, nickName, avatarUrl, totalRecharge)
        VALUES ($openId, $nickName, $avatarUrl, $totalRecharge)
      `)
      stmt.run({
        $openId: data.openId,
        $nickName: data.nickName || '未命名用户',
        $avatarUrl: data.avatarUrl || '',
        $totalRecharge: data.totalRecharge || 0
      })
      stmt.free()
      const result = db.exec('SELECT last_insert_rowid() as id')
      if (!result || !result[0] || !result[0].values || !result[0].values[0]) {
        throw new Error('无法获取插入的ID')
      }
      const lastId = result[0].values[0][0]
      const { saveDatabase } = require('../db/database')
      saveDatabase()
      const user = this.findById(lastId)
      if (!user) {
        throw new Error('创建用户后无法查询到用户')
      }
      return user
    } catch (error) {
      console.error('User.create error:', error)
      throw error
    }
  }

  static update(id, data) {
    const db = getDatabase()
    const updates = []
    const params = { $id: id }
    
    if (data.nickName !== undefined) {
      updates.push('nickName = $nickName')
      params.$nickName = data.nickName
    }
    
    if (data.avatarUrl !== undefined) {
      updates.push('avatarUrl = $avatarUrl')
      params.$avatarUrl = data.avatarUrl
    }
    
    if (updates.length === 0) return this.findById(id)
    
    updates.push('updatedAt = CURRENT_TIMESTAMP')
    
    const stmt = db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = $id`)
    stmt.run(params)
    stmt.free()
    
    const { saveDatabase } = require('../db/database')
    saveDatabase()
    
    return this.findById(id)
  }

  static findOneAndUpdate(condition, update) {
    const user = this.findOne(condition)
    if (!user) return null

    const db = getDatabase()
    const updates = []
    const params = {}
    
    if (update.$inc && update.$inc.totalRecharge) {
      updates.push('totalRecharge = totalRecharge + $totalRecharge')
      params.$totalRecharge = update.$inc.totalRecharge
    }
    
    if (updates.length === 0) return user
    
    updates.push('updatedAt = CURRENT_TIMESTAMP')
    params.$id = user.id
    
    const stmt = db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = $id`)
    stmt.run(params)
    stmt.free()
    
    const { saveDatabase } = require('../db/database')
    saveDatabase()
    
    return this.findById(user.id)
  }

  static findOrCreate(condition, defaults) {
    try {
      let user = this.findOne(condition)
      if (!user) {
        user = this.create({ ...defaults, ...condition })
      }
      if (!user) {
        throw new Error('findOrCreate 失败：无法创建或查找用户')
      }
      return user
    } catch (error) {
      console.error('User.findOrCreate error:', error)
      throw error
    }
  }
}

module.exports = User
