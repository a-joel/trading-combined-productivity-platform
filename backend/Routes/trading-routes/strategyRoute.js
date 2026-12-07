const express = require('express');
const router = express.Router();
const Strategy = require('../../models/trading-models/strategySchema.js');
const protect = require('../../middleware/auth.js'); // Your JWT auth middleware

// ==========================================
// @route   GET /api/strategies
// @desc    Get all strategies for the logged-in user
// @access  Private
// ==========================================
router.get('/', protect, async (req, res) => {
  try {
    // Only fetch strategies belonging to the authenticated user
    const strategies = await Strategy.find({ user: req.user.id }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: strategies.length,
      data: strategies
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error fetching strategies', error: error.message });
  }
});

// ==========================================
// @route   GET /api/strategies/:id
// @desc    Get a single strategy by ID
// @access  Private
// ==========================================
router.get('/:id', protect, async (req, res) => {
  try {
    // Ensure the strategy exists AND belongs to the user
    const strategy = await Strategy.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });

    if (!strategy) {
      return res.status(404).json({ success: false, message: 'Strategy not found or unauthorized' });
    }

    res.status(200).json({ success: true, data: strategy });
  } catch (error) {
    // Handle invalid MongoDB ObjectId format
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Strategy not found' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
});

// ==========================================
// @route   POST /api/strategies
// @desc    Create a new strategy
// @access  Private
// ==========================================
router.post('/new', protect, async (req, res) => {
  try {
    // Inject the user ID from the authenticated token
    const strategyData = {
      ...req.body,
      user: req.user.id
    };

    const strategy = await Strategy.create(strategyData);

    res.status(201).json({
      success: true,
      message: 'Strategy created successfully',
      data: strategy
    });
  } catch (error) {
    console.log(error);
    
    // Handle Mongoose validation errors (e.g., missing required fields, invalid enum)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: 'Validation Error', errors: messages });
    }
    res.status(500).json({ success: false, message: 'Server Error creating strategy', error: error.message });
  }
});

// ==========================================
// @route   PUT /api/strategies/:id
// @desc    Update a strategy
// @access  Private
// ==========================================
router.put('/:id', protect, async (req, res) => {
  try {
    let strategy = await Strategy.findOne({ _id: req.params.id, user: req.user.id });

    if (!strategy) {
      return res.status(404).json({ success: false, message: 'Strategy not found or unauthorized' });
    }

    // Prevent the user from changing the ownership of the strategy
    if (req.body.user) {
      delete req.body.user; 
    }

    // Update the strategy
    strategy = await Strategy.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { 
        new: true,          // Return the updated document
        runValidators: true // Ensure Mongoose validates the updated data (crucial for arrays/enums)
      }
    );

    res.status(200).json({
      success: true,
      message: 'Strategy updated successfully',
      data: strategy
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: 'Validation Error', errors: messages });
    }
    res.status(500).json({ success: false, message: 'Server Error updating strategy', error: error.message });
  }
});

// ==========================================
// @route   DELETE /api/strategies/:id
// @desc    Delete a strategy
// @access  Private
// ==========================================
router.delete('/:id', protect, async (req, res) => {
  try {
    const strategy = await Strategy.findOne({ _id: req.params.id, user: req.user.id });

    if (!strategy) {
      return res.status(404).json({ success: false, message: 'Strategy not found or unauthorized' });
    }

    await strategy.deleteOne(); // Or Strategy.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: 'Strategy deleted successfully',
      data: {}
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error deleting strategy', error: error.message });
  }
});

module.exports = router;