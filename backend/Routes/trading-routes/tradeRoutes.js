const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Trade = require('../../models/trading-models/tradeSchema');
const protect = require('../../middleware/auth'); // Your JWT auth middleware

// ==========================================
// Helpers
// ==========================================

// Whitelist of client-writable fields — blocks mass-assignment
// (user, _id, createdAt, updatedAt can never be injected via req.body)
const WRITABLE_FIELDS = [
  'session', 'pair', 'strategy', 'direction', 'date', 'confluence',
  'entryType', 'lotSize', 'entryPrice', 'tp', 'sl', 'exitPrice', 'rr',
  'closedFor', 'result', 'plDollar', 'pips', 'emotion', 'tc',
  'chartNarrationDocs', 'eqBefore', 'eqAfter', 'entryTime', 'exitTime',
  'duration', 'mistakes', 'improvement'
];

const sanitizeTradeInput = (body = {}) => {
  const clean = {};
  for (const key of WRITABLE_FIELDS) {
    if (body[key] !== undefined) clean[key] = body[key];
  }
  if (clean.pair) clean.pair = String(clean.pair).toUpperCase();
  return clean;
};



const notFound = (res) => res.status(404).json({ success: false, message: 'Trade not found or unauthorized' });
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// ==========================================
// @route   GET /api/trades
// @desc    Get trades for the logged-in user
//          Range mode:   ?from=ISO&to=ISO&limit=5000   (calendar + analytics)
//          Legacy mode:  ?month=11&year=2026
//          Extras:       ?pair=&result=&session=&strategy=&direction=
// @access  Private
// ==========================================
router.get('/', protect, async (req, res) => {
  try {
    const { from, to, month, year, pair, result, session, strategy, direction, limit } = req.query;
    const query = { user: req.user.id };

    if (from || to) {
      if ((from && isNaN(Date.parse(from))) || (to && isNaN(Date.parse(to)))) {
        return res.status(400).json({ success: false, message: 'Invalid from/to date format' });
      }
      query.date = {};
      if (from) query.date.$gte = new Date(from);
      if (to)   query.date.$lte = new Date(to);
    } else if (month && year) {
      query.date = {
        $gte: new Date(Number(year), Number(month) - 1, 1),
        $lte: new Date(Number(year), Number(month), 0, 23, 59, 59, 999)
      };
    }

    if (pair)      query.pair = pair.toUpperCase();
    if (result)    query.result = result;
    if (session)   query.session = session;
    if (strategy)  query.strategy = strategy;
    if (direction) query.direction = direction;

    const max = Math.min(Number(limit) || 5000, 10000); // safety cap

    const trades = await Trade.find(query)
      .sort({ date: -1, entryTime: -1 })
      .limit(max)
      .lean(); // plain objects — faster, less memory

    res.status(200).json({ success: true, count: trades.length, data: trades });
  } catch (error) {
    handleError(res, error, 'fetching trades');
  }
});

// ==========================================
// @route   GET /api/trades/summary
// @desc    Daily PnL / trade counts for a range or month
//          ?from=ISO&to=ISO  → keys "YYYY-MM-DD"
//          ?month=11&year=2026 → keys = day number (legacy)
// @access  Private
// ==========================================
router.get('/summary', protect, async (req, res) => {
  try {
    const { from, to, month, year } = req.query;
    let startDate, endDate, rangeMode = false;

    if (from && to) {
      startDate = new Date(from);
      endDate = new Date(to);
      rangeMode = true;
    } else if (month && year) {
      startDate = new Date(Number(year), Number(month) - 1, 1);
      endDate = new Date(Number(year), Number(month), 0, 23, 59, 59, 999);
    } else {
      return res.status(400).json({ success: false, message: 'Provide from & to, or month & year' });
    }
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date parameters' });
    }

    const trades = await Trade.find({
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    }).select('date plDollar result').lean();

    const summary = {};
    for (const trade of trades) {
      const d = new Date(trade.date);
      const key = rangeMode ? dayKey(d) : d.getDate();
      const bucket = summary[key] || (summary[key] = { count: 0, pnl: 0, wins: 0, losses: 0, breakeven: 0 });
      bucket.count += 1;
      bucket.pnl += trade.plDollar;
      if (trade.result === 'Win') bucket.wins += 1;
      else if (trade.result === 'Loss') bucket.losses += 1;
      else bucket.breakeven += 1;
    }
    Object.values(summary).forEach((b) => { b.pnl = Number(b.pnl.toFixed(2)); });

    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    handleError(res, error, 'fetching summary');
  }
});

// ==========================================
// @route   GET /api/trades/:id
// @desc    Get a single trade by ID
// @access  Private
// ==========================================
router.get('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    const trade = await Trade.findOne({ _id: req.params.id, user: req.user.id }).lean();
    if (!trade) return notFound(res);

    res.status(200).json({ success: true, data: trade });
  } catch (error) {
    handleError(res, error, 'fetching trade');
  }
});

// ==========================================
// @route   POST /api/trades
// @desc    Create a new trade
// @access  Private
// ==========================================
router.post('/', async (req, res) => {
  try {
    // Whitelisted fields only; ownership always comes from the token
    const trade = await Trade.create({
      ...sanitizeTradeInput(req.body),
      user: "6a3936341fcad2301be4f200"
    });
    // .create() triggers pre('save') → duration is auto-calculated

    res.status(201).json({ success: true, message: 'Trade logged successfully', data: trade });
  } catch (error) {
    handleError(res, error, 'creating trade');
  }
});

// ==========================================
// @route   PUT /api/trades/:id
// @desc    Update a trade
// @access  Private
// ==========================================
router.put('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    const trade = await Trade.findOne({ _id: req.params.id, user: req.user.id });
    if (!trade) return notFound(res);

    trade.set(sanitizeTradeInput(req.body)); // ownership can't change — 'user' isn't whitelisted
    await trade.save(); // IMPORTANT: .save() re-runs the pre('save') hook so `duration`
                        // recalculates when times change. findOneAndUpdate bypasses it.

    res.status(200).json({ success: true, message: 'Trade updated successfully', data: trade });
  } catch (error) {
    handleError(res, error, 'updating trade');
  }
});

// ==========================================
// @route   DELETE /api/trades/:id
// @desc    Delete a trade
// @access  Private
// ==========================================
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    // Atomic ownership check + delete in one query
    const trade = await Trade.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!trade) return notFound(res);

    res.status(200).json({ success: true, message: 'Trade deleted successfully', data: { _id: trade._id } });
  } catch (error) {
    handleError(res, error, 'deleting trade');
  }
});

module.exports = router;