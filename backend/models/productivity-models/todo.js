const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User ID is required"]
    },
    title: {
        type: String,
        required: [true, "Task title is required"],
        trim: true,
        maxLength: [100, "Task title cannot exceed 100 characters"]
    },
    isCompleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model("Todo", todoSchema);