const fs = require('fs');
const path = require('path');
const { initialItems, initialUsers } = require('./seedData');

// Resolve primary and fallback paths (supports serverless /tmp on Vercel/AWS)
const primaryDbPath = path.join(__dirname, 'db.json');
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const serverlessDbPath = path.join('/tmp', 'lost_found_db.json');
const activeDbPath = isServerless ? serverlessDbPath : primaryDbPath;

let memoryDB = null;

function ensureDirExists(filePath) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch (err) {}
}

function atomicWriteFileSync(filePath, content) {
  ensureDirExists(filePath);
  const tempPath = `${filePath}.${Date.now()}.tmp`;
  try {
    fs.writeFileSync(tempPath, content, 'utf8');
    fs.renameSync(tempPath, filePath);
    return true;
  } catch (err) {
    try {
      fs.writeFileSync(filePath, content, 'utf8');
      return true;
    } catch (writeErr) {
      return false;
    }
  } finally {
    if (fs.existsSync(tempPath)) {
      try { fs.unlinkSync(tempPath); } catch (e) {}
    }
  }
}

function readDB() {
  if (memoryDB && Array.isArray(memoryDB.items) && Array.isArray(memoryDB.users)) {
    return memoryDB;
  }

  try {
    if (fs.existsSync(activeDbPath)) {
      const raw = fs.readFileSync(activeDbPath, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) {
        if (!Array.isArray(parsed.users)) {
          parsed.users = JSON.parse(JSON.stringify(initialUsers));
        }
        memoryDB = parsed;
        return memoryDB;
      }
    }
  } catch (err) {
    console.warn(`[DB Warn] Could not read ${activeDbPath}, attempting primary or seed fallback.`);
  }

  if (activeDbPath !== primaryDbPath) {
    try {
      if (fs.existsSync(primaryDbPath)) {
        const raw = fs.readFileSync(primaryDbPath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) {
          if (!Array.isArray(parsed.users)) {
            parsed.users = JSON.parse(JSON.stringify(initialUsers));
          }
          memoryDB = parsed;
          return memoryDB;
        }
      }
    } catch (err) {}
  }

  // Initialize fresh seed
  memoryDB = {
    items: JSON.parse(JSON.stringify(initialItems)),
    claims: [],
    users: JSON.parse(JSON.stringify(initialUsers))
  };

  writeDB(memoryDB);
  return memoryDB;
}

function writeDB(data) {
  memoryDB = data;
  try {
    const serialized = JSON.stringify(data, null, 2);
    const success = atomicWriteFileSync(activeDbPath, serialized);
    if (!success && isServerless) {
      atomicWriteFileSync(serverlessDbPath, serialized);
    }
  } catch (err) {
    console.warn('[DB Warn] File system write failed, retaining in-memory state:', err.message);
  }
}

function sanitizeString(str, maxLength = 255) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLength);
}

module.exports = {
  readDB,
  writeDB,
  sanitizeString,
  atomicWriteFileSync
};
