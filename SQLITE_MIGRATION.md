# MongoDB 到 SQLite 迁移完成

## ✅ 已完成的迁移

项目已成功从 MongoDB 迁移到 SQLite！

### 主要变更

1. **数据库驱动**
   - ❌ 移除：`mongoose`
   - ✅ 新增：`sql.js` (纯 JavaScript SQLite 实现，无需编译)

2. **数据库文件**
   - 数据库文件位置：`server/database.db`
   - 自动创建表结构
   - 自动保存（每30秒 + 进程退出时）

3. **模型更新**
   - `User` 模型：使用 SQLite 查询
   - `Fish` 模型：使用 SQLite 查询
   - `Transaction` 模型：使用 SQLite 查询

4. **路由更新**
   - 所有路由已更新为使用 SQLite 模型
   - 移除了所有 MongoDB 特定的查询方法

5. **游戏逻辑**
   - `gameLogic.js` 已更新为使用 SQLite

## 🎯 优势

1. **无需安装 MongoDB**
   - SQLite 是文件数据库，无需单独服务
   - 数据库文件存储在 `server/database.db`

2. **更简单的部署**
   - 不需要配置 MongoDB 连接
   - 数据库文件可以轻松备份和迁移

3. **开发友好**
   - 本地开发更简单
   - 可以直接查看数据库文件

## 📝 使用说明

### 启动服务

```bash
cd server
npm start
```

数据库会自动初始化，如果 `database.db` 不存在会自动创建。

### 数据库文件

- 位置：`server/database.db`
- 备份：直接复制 `database.db` 文件即可
- 删除：删除 `database.db` 文件会重新创建空数据库

### 环境变量

`.env` 文件中不再需要 `MONGODB_URI`，可以移除：

```env
# 不再需要
# MONGODB_URI=mongodb://localhost:27017/e-fish-tank
```

## 🔄 数据迁移（如果需要）

如果你之前有 MongoDB 数据需要迁移：

1. 导出 MongoDB 数据为 JSON
2. 编写脚本将 JSON 数据导入 SQLite
3. 或手动在应用中重新创建数据

## ⚠️ 注意事项

1. **性能**：SQLite 适合中小型应用，如果数据量很大（百万级），建议使用 PostgreSQL 或 MySQL
2. **并发**：SQLite 的并发写入性能有限，但读取性能很好
3. **备份**：定期备份 `database.db` 文件

## 🐛 故障排除

### 数据库文件损坏

如果数据库文件损坏，删除 `server/database.db`，服务重启时会自动创建新数据库。

### 查询错误

如果遇到查询错误，检查：
1. 表是否已创建（查看 `server/db/database.js` 中的 `createTables` 函数）
2. SQL 语法是否正确
3. 参数绑定是否正确

---

**迁移完成！现在可以正常使用 SQLite 数据库了。** 🎉

