const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '../database/gympro.db')

const db = new Database(DB_PATH)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

const schemaPath = path.join(__dirname, '../database/schema.sql')
const schema = fs.readFileSync(schemaPath, 'utf8')
db.exec(schema)

module.exports = db
