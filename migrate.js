// =====================================================
// 迁移脚本：data/*.json → MySQL xiaohongshu 数据库
// 张凯悦 / 24001010211 / 2026-12-08
// 用法：node migrate.js
// =====================================================
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const DB_CONFIG = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
};
const DB_NAME = 'xiaohongshu';

const DATA_DIR = path.join(__dirname, 'data');

async function main() {
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('✅ MySQL 连接成功');

  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${DB_NAME}\``);
  console.log(`✅ 数据库 ${DB_NAME} 已就绪`);

  await dropAllTables(conn);
  await createTables(conn);

  await migrateUsers(conn);
  await migrateNotes(conn);
  await migrateRedNotes(conn);
  await migrateLives(conn);
  await migrateNotifications(conn);
  await migrateMessages(conn);
  await migrateNoteDetails(conn);

  await conn.end();
  console.log('\n🎉 全部迁移完成！');
}

async function dropAllTables(conn) {
  const tables = ['note_details', 'messages', 'notifications', 'lives', 'red_notes', 'notes', 'users'];
  for (const t of tables) {
    await conn.query(`DROP TABLE IF EXISTS \`${t}\``);
  }
  console.log('✅ 旧表已清理');
}

async function createTables(conn) {
  await conn.query(`
    CREATE TABLE users (
      id VARCHAR(32) PRIMARY KEY,
      userName VARCHAR(64) NOT NULL UNIQUE,
      avatar VARCHAR(255) DEFAULT '',
      password VARCHAR(512) NOT NULL,
      bio VARCHAR(255) DEFAULT '',
      follows INT DEFAULT 0,
      fans INT DEFAULT 0,
      likesCollects INT DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await conn.query(`
    CREATE TABLE notes (
      id INT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      cover VARCHAR(255) NOT NULL,
      author VARCHAR(64) NOT NULL,
      authorAvatar VARCHAR(255) DEFAULT '',
      likes INT DEFAULT 0,
      category VARCHAR(32) NOT NULL,
      tags JSON,
      overlay VARCHAR(255) DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await conn.query(`
    CREATE TABLE red_notes (
      id INT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      cover VARCHAR(255) NOT NULL,
      author VARCHAR(64) NOT NULL,
      authorAvatar VARCHAR(255) DEFAULT '',
      likes INT DEFAULT 0,
      category VARCHAR(32) NOT NULL,
      tags JSON,
      overlay VARCHAR(255) DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await conn.query(`
    CREATE TABLE lives (
      id INT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      cover VARCHAR(255) NOT NULL,
      author VARCHAR(64) NOT NULL,
      authorAvatar VARCHAR(255) DEFAULT '',
      viewers INT DEFAULT 0,
      category VARCHAR(32) NOT NULL,
      isLive TINYINT(1) DEFAULT 1,
      tags JSON
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await conn.query(`
    CREATE TABLE notifications (
      id INT PRIMARY KEY,
      groupName VARCHAR(32) NOT NULL,
      userName VARCHAR(64) NOT NULL,
      userAvatar VARCHAR(255) DEFAULT '',
      action VARCHAR(128) DEFAULT '',
      content TEXT,
      thumb VARCHAR(255) DEFAULT '',
      time VARCHAR(32) DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await conn.query(`
    CREATE TABLE messages (
      id INT PRIMARY KEY,
      userName VARCHAR(64) NOT NULL,
      userAvatar VARCHAR(255) DEFAULT '',
      lastMessage TEXT,
      time VARCHAR(32) DEFAULT '',
      active TINYINT(1) DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await conn.query(`
    CREATE TABLE note_details (
      id INT PRIMARY KEY,
      content TEXT,
      createdAt VARCHAR(32) DEFAULT '',
      views INT DEFAULT 0,
      collects INT DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  console.log('✅ 7 张表已创建');
}

function readJson(file) {
  const raw = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
  return JSON.parse(raw);
}

async function migrateUsers(conn) {
  const json = readJson('users.json');
  const users = json.zhang_data.allUsers;
  for (const u of users) {
    await conn.query(
      'INSERT INTO users (id, userName, avatar, password) VALUES (?, ?, ?, ?)',
      [u.id, u.userName, u.avatar || '', u.password]
    );
  }
  console.log(`  users: ${users.length} 条`);
}

async function migrateNotes(conn) {
  const json = readJson('notes.json');
  const list = json.zhang_data.list;
  for (const n of list) {
    await conn.query(
      'INSERT INTO notes (id, title, cover, author, authorAvatar, likes, category, tags, overlay) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [n.id, n.title, n.cover, n.author, n.authorAvatar || '', n.likes || 0, n.category, JSON.stringify(n.tags || []), n.overlay || '']
    );
  }
  console.log(`  notes: ${list.length} 条`);
}

async function migrateRedNotes(conn) {
  const json = readJson('red-notes.json');
  const list = json.zhang_data.list;
  for (const n of list) {
    await conn.query(
      'INSERT INTO red_notes (id, title, cover, author, authorAvatar, likes, category, tags, overlay) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [n.id, n.title, n.cover, n.author, n.authorAvatar || '', n.likes || 0, n.category, JSON.stringify(n.tags || []), n.overlay || '']
    );
  }
  console.log(`  red_notes: ${list.length} 条`);
}

async function migrateLives(conn) {
  const json = readJson('lives.json');
  const list = json.zhang_data.list;
  for (const l of list) {
    await conn.query(
      'INSERT INTO lives (id, title, cover, author, authorAvatar, viewers, category, isLive, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [l.id, l.title, l.cover, l.author, l.authorAvatar || '', l.viewers || 0, l.category, l.isLive ? 1 : 0, JSON.stringify(l.tags || [])]
    );
  }
  console.log(`  lives: ${list.length} 条`);
}

async function migrateNotifications(conn) {
  const json = readJson('notifications.json');
  const list = json.zhang_data.list;
  for (const n of list) {
    await conn.query(
      'INSERT INTO notifications (id, groupName, userName, userAvatar, action, content, thumb, time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [n.id, n.group || n.groupName || '', n.userName, n.userAvatar || '', n.action || '', n.content || '', n.thumb || '', n.time || '']
    );
  }
  console.log(`  notifications: ${list.length} 条`);
}

async function migrateMessages(conn) {
  const json = readJson('messages.json');
  const list = json.zhang_data.list;
  for (const m of list) {
    await conn.query(
      'INSERT INTO messages (id, userName, userAvatar, lastMessage, time, active) VALUES (?, ?, ?, ?, ?, ?)',
      [m.id, m.userName, m.userAvatar || '', m.lastMessage || '', m.time || '', m.active ? 1 : 0]
    );
  }
  console.log(`  messages: ${list.length} 条`);
}

async function migrateNoteDetails(conn) {
  const json = readJson('note-detail.json');
  const list = json.zhang_data;
  for (const d of list) {
    await conn.query(
      'INSERT INTO note_details (id, content, createdAt, views, collects) VALUES (?, ?, ?, ?, ?)',
      [d.id, d.content || '', d.createdAt || '', d.views || 0, d.collects || 0]
    );
  }
  console.log(`  note_details: ${list.length} 条`);
}

main().catch(err => {
  console.error('❌ 迁移失败:', err.message);
  process.exit(1);
});
