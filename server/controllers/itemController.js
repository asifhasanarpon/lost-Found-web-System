const { readDB, writeDB, sanitizeString } = require('../data/dbHelper');
const { initialItems, initialUsers } = require('../data/seedData');

// Generate collision-resistant unique item ID
function generateUniqueId(existingItems) {
  const existingIds = new Set(existingItems.map(i => i.id));
  let attempts = 0;
  while (attempts < 100) {
    const candidate = 'LF-' + (Math.floor(1000 + Math.random() * 9000));
    if (!existingIds.has(candidate)) {
      return candidate;
    }
    attempts++;
  }
  return 'LF-' + Date.now().toString().slice(-4) + Math.floor(Math.random() * 90 + 10);
}

// GET /api/items - Fetch all items with optional filters
exports.getAllItems = (req, res) => {
  try {
    const db = readDB();
    const { type, category, status, search, limit } = req.query;
    let result = [...db.items];

    if (type && type !== 'all') {
      result = result.filter(i => i.type === type);
    }
    if (category && category !== 'all') {
      result = result.filter(i => i.category === category);
    }
    if (status && status !== 'all') {
      result = result.filter(i => i.status === status);
    }
    if (search) {
      const q = search.toLowerCase().trim();
      result = result.filter(i =>
        (i.title && i.title.toLowerCase().includes(q)) ||
        (i.location && i.location.toLowerCase().includes(q)) ||
        (i.description && i.description.toLowerCase().includes(q)) ||
        (i.id && i.id.toLowerCase().includes(q)) ||
        (i.reporterName && i.reporterName.toLowerCase().includes(q))
      );
    }

    if (limit && !isNaN(limit) && Number(limit) > 0) {
      result = result.slice(0, Number(limit));
    }

    return res.json({
      success: true,
      count: result.length,
      items: result
    });
  } catch (err) {
    console.error('[API Error: getAllItems]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve items. Internal server error.'
    });
  }
};

// GET /api/stats - High-level metrics
exports.getStats = (req, res) => {
  try {
    const db = readDB();
    const items = db.items || [];
    const totalLost = items.filter(i => i.type === 'lost' && i.status !== 'resolved').length;
    const totalFound = items.filter(i => i.type === 'found' && i.status !== 'resolved').length;
    const totalResolved = items.filter(i => i.status === 'resolved').length;
    const totalClaims = items.reduce((acc, item) => acc + (Array.isArray(item.claims) ? item.claims.length : 0), 0);

    return res.json({
      success: true,
      stats: {
        totalItems: items.length,
        totalLost,
        totalFound,
        totalResolved,
        totalClaims
      }
    });
  } catch (err) {
    console.error('[API Error: getStats]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to compute system metrics.'
    });
  }
};

// POST /api/items - Create item with rigorous validation
exports.createItem = (req, res) => {
  try {
    const db = readDB();
    const {
      type,
      title,
      category,
      location,
      date,
      description,
      reward,
      urgent,
      reporterName,
      reporterEmail,
      reporterPhone,
      image
    } = req.body || {};

    const cleanType = sanitizeString(type, 20).toLowerCase();
    const cleanTitle = sanitizeString(title, 150);
    const cleanCategory = sanitizeString(category, 50);
    const cleanLocation = sanitizeString(location, 150);
    const cleanDate = sanitizeString(date, 20) || new Date().toISOString().split('T')[0];
    const cleanDesc = sanitizeString(description, 2000);
    const cleanReward = sanitizeString(reward, 60);
    const cleanReporter = sanitizeString(reporterName, 100);
    const cleanEmail = sanitizeString(reporterEmail, 100);
    const cleanPhone = sanitizeString(reporterPhone, 40);

    // Validate Required Fields
    if (!cleanType || !cleanTitle || !cleanCategory || !cleanLocation || !cleanReporter || !cleanPhone) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: Title, Type, Category, Location, Reporter Name, and Phone are required.'
      });
    }

    if (cleanType !== 'lost' && cleanType !== 'found') {
      return res.status(400).json({
        success: false,
        message: 'Invalid item type. Must be "lost" or "found".'
      });
    }

    // Phone format sanity check (minimum 7 digits/characters)
    if (cleanPhone.replace(/[^0-9]/g, '').length < 7) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number with at least 7 digits.'
      });
    }

    const newItem = {
      id: generateUniqueId(db.items),
      type: cleanType,
      title: cleanTitle,
      category: cleanCategory,
      location: cleanLocation,
      date: cleanDate,
      description: cleanDesc,
      reward: cleanReward,
      status: 'open',
      verified: true,
      urgent: Boolean(urgent),
      reporterName: cleanReporter,
      reporterEmail: cleanEmail,
      reporterPhone: cleanPhone,
      image: typeof image === 'string' ? image : '',
      createdAt: new Date().toISOString(),
      claims: []
    };

    db.items.unshift(newItem);
    writeDB(db);

    return res.status(201).json({
      success: true,
      message: 'Item reported successfully!',
      item: newItem
    });
  } catch (err) {
    console.error('[API Error: createItem]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to create item listing.'
    });
  }
};

// PATCH /api/items/:id/status - Toggle or update item status
exports.updateItemStatus = (req, res) => {
  try {
    const db = readDB();
    const { id } = req.params;
    const { status } = req.body || {};

    const itemIndex = db.items.findIndex(i => i.id === id);
    if (itemIndex === -1) {
      return res.status(404).json({ success: false, message: `Item #${id} not found.` });
    }

    const currentStatus = db.items[itemIndex].status;
    let nextStatus = status ? sanitizeString(status, 20).toLowerCase() : null;

    if (!nextStatus) {
      nextStatus = currentStatus === 'resolved' ? 'open' : 'resolved';
    }

    if (nextStatus !== 'open' && nextStatus !== 'resolved') {
      return res.status(400).json({ success: false, message: 'Status must be "open" or "resolved".' });
    }

    db.items[itemIndex].status = nextStatus;
    db.items[itemIndex].updatedAt = new Date().toISOString();
    writeDB(db);

    return res.json({
      success: true,
      message: `Item #${id} status updated to ${nextStatus}.`,
      item: db.items[itemIndex]
    });
  } catch (err) {
    console.error('[API Error: updateItemStatus]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to update item status.'
    });
  }
};

// POST /api/items/:id/claim - Submit verification proof / claim
exports.submitClaim = (req, res) => {
  try {
    const db = readDB();
    const { id } = req.params;
    const { claimantName, claimantPhone, proofMessage } = req.body || {};

    const item = db.items.find(i => i.id === id);
    if (!item) {
      return res.status(404).json({ success: false, message: `Item #${id} not found.` });
    }

    const cleanName = sanitizeString(claimantName, 100);
    const cleanPhone = sanitizeString(claimantPhone, 40);
    const cleanProof = sanitizeString(proofMessage, 1500);

    if (!cleanName || !cleanPhone || !cleanProof) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone number, and proof description are required to submit an ownership claim.'
      });
    }

    if (cleanPhone.replace(/[^0-9]/g, '').length < 7) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number with at least 7 digits.'
      });
    }

    const newClaim = {
      id: 'CLM-' + Date.now(),
      claimantName: cleanName,
      claimantPhone: cleanPhone,
      proofMessage: cleanProof,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    item.claims = item.claims || [];
    item.claims.push(newClaim);
    writeDB(db);

    return res.status(201).json({
      success: true,
      message: 'Ownership verification claim submitted successfully!',
      claim: newClaim,
      item
    });
  } catch (err) {
    console.error('[API Error: submitClaim]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit ownership claim.'
    });
  }
};

// DELETE /api/items/:id - Safely delete listing
exports.deleteItem = (req, res) => {
  try {
    const db = readDB();
    const { id } = req.params;
    const initialLen = db.items.length;
    db.items = db.items.filter(i => i.id !== id);

    if (db.items.length === initialLen) {
      return res.status(404).json({ success: false, message: `Item #${id} not found.` });
    }

    writeDB(db);
    return res.json({ success: true, message: `Item #${id} removed successfully.` });
  } catch (err) {
    console.error('[API Error: deleteItem]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete item.'
    });
  }
};

// POST /api/reset - Reset sample demo data safely
exports.resetDB = (req, res) => {
  try {
    const seed = {
      items: JSON.parse(JSON.stringify(initialItems)),
      claims: [],
      users: JSON.parse(JSON.stringify(initialUsers))
    };
    writeDB(seed);
    return res.json({
      success: true,
      message: 'Default sample community records restored successfully.',
      count: seed.items.length
    });
  } catch (err) {
    console.error('[API Error: resetDB]', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to reset database.'
    });
  }
};
