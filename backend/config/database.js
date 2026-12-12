const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const db = new DatabaseSync(process.env.DB_PATH || path.join(__dirname, '..', 'studiobeat.db'));
db.exec('PRAGMA foreign_keys = ON');

module.exports = db;
