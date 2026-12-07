const mongoose = require('mongoose');

const strategySchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true 
  },
  name: { 
    type: String, 
    required: [true, 'Strategy name is required'],
    trim: true 
  },
  description: { 
    type: String, 
    trim: true, 
    default: '' 
  },
  // Timeframe Contexts
  htf: { 
    type: String, 
    trim: true, 
    default: 'Check for trend and POI' 
  },
  mtf: { 
    type: String, 
    trim: true, 
    default: 'Check for POI unmitigated' 
  },
  ltf: { 
    type: String, 
    trim: true, 
    default: 'Wait for BoS or MSS' 
  },
  // Simple array of strings for checklist (e.g., ["BoS", "Liquidity Sweep"])
  checklist: {
    type: [String],
    default: [],
    validate: {
      validator: function(arr) { return arr.length <= 15; },
      message: 'Checklist cannot exceed 15 items.'
    }
  },
  // Google Drive Image URL
  imageUrl: { 
    type: String, 
    trim: true, 
    default: '' 
  },
  isActive: { 
    type: Boolean, 
    default: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('Strategy', strategySchema);