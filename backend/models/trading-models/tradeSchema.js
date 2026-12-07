const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true // Crucial for fast querying by user
  },
  
  // --- Trade Context ---
  session: { 
    type: String, 
    enum: ['Asia', 'London', 'New York', 'Overlap', 'Other'],
    required: true, 
    default: 'London'
    
  },
  pair: { 
    type: String, 
    required: true, 
    trim: true, 
    uppercase: true // Ensures "eurusd" becomes "EURUSD"
  },
  strategy: { 
    type: String, 
    required: true,
    trim: true 
    // Note: You can change this to `type: mongoose.Schema.Types.ObjectId, ref: 'Strategy'` 
    // if you want to strictly link it to the Strategy model we just built.
  },
  direction: { 
    type: String, 
    enum: ['Long', 'Short'], 
    required: true 
  },
  date: { 
    type: Date, 
    required: true,
    index: true // Crucial for fast calendar/monthly filtering
  },
  confluence: { 
    type: Number, 
    min: 1, 
    max: 5,
    default: 3 
  },
  
  // --- Execution Details ---
  entryType: { 
    type: String, 
    enum: ['Market', 'Limit', 'Stop'], 
    default: 'Market' 
  },
  lotSize: { 
    type: Number, 
    required: true, 
    min: 0.01 
  },
  entryPrice: { type: Number, required: true },
  tp: { type: Number }, // Take Profit
  sl: { type: Number }, // Stop Loss
  exitPrice: { type: Number },
  rr: { type: Number }, // Risk to Reward Ratio
  
  // --- Outcome ---
  closedFor: { 
    type: String, 
    enum: ['TP', 'SL', 'Manual', 'Breakeven', 'Other'], 
    default: 'Manual' 
  },
  result: { 
    type: String, 
    enum: ['Win', 'Loss', 'Breakeven'], 
    required: true 
  },
  plDollar: { type: Number, required: true }, // Profit/Loss in account currency
  pips: { type: Number },
  
  // --- Psychology & Notes ---
  emotion: { 
    type: String, 
    enum: ['Calm', 'Confident', 'FOMO', 'Revenge', 'Anxious', 'Greedy', 'Other'],
    default: 'Calm'
  },
  tc: { 
    type: String, 
    trim: true,
    default: '' 
  }, // Trade Comments / Setup Notes
  chartNarrationDocs: { 
    type: String, 
    trim: true,
    default: '' 
  }, // URL to Google Docs, Notion, or Image

  // --- Review & Growth ---
mistakes: {
  type: [{ type: String, trim: true, lowercase: true }],
  default: []
  // e.g. ['early entry', 'moved stop loss', 'oversized lot']
},
improvement: {
  type: String,
  trim: true,
  default: '' // "What will I do better next time?"
},
  
  // --- Equity & Timing ---
  eqBefore: { type: Number }, // Equity Before trade
  eqAfter: { type: Number },  // Equity After trade
  entryTime: { type: Date },
  exitTime: { type: Date },
  duration: { 
    type: String, 
    default: '' // e.g., "1h 30m"
  }
}, { 
  timestamps: true // Adds createdAt and updatedAt
});

// ==========================================
// INDUSTRY-LEVEL: Auto-calculate Duration
// ==========================================
tradeSchema.pre('save', async function() {
  // Check if both times exist
  if (this.entryTime && this.exitTime) {
    // Safely parse them into Date objects (handles string inputs from frontend)
    const entryDate = new Date(this.entryTime);
    const exitDate = new Date(this.exitTime);
    
    // Calculate difference in milliseconds
    const diffMs = exitDate - entryDate;
    
    // Only calculate if the exit time is actually after the entry time
    if (diffMs > 0) {
      const diffMins = Math.round(diffMs / 60000);
      
      if (diffMins < 60) {
        this.duration = `${diffMins}m`;
      } else {
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        this.duration = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
      }
    } else {
      this.duration = '0m'; // Fallback if exit is before entry
    }
  }
});

// Compound index for efficient querying (e.g., finding all "Win" trades for a user in a specific month)
tradeSchema.index({ user: 1, date: -1 });
tradeSchema.index({ user: 1, pair: 1 });

// Stats/aggregation indexes (your { user: 1, date: -1 } already covers range queries)
tradeSchema.index({ user: 1, mistakes: 1 });   // multikey — mistake frequency queries
tradeSchema.index({ user: 1, strategy: 1 });
tradeSchema.index({ user: 1, session: 1 });

module.exports = mongoose.model('Trade', tradeSchema);