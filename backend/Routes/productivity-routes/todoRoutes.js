const express = require('express');
const Todo = require('../../models/productivity-models/todo'); // Adjust path to your model
const router = express.Router();

// 1. GET: Fetch todos (with optional filtering)
router.get('/', async (req, res) => {
    try {
        const { userId, filter } = req.query;
        let query = {};
        
        if (userId) query.userId = userId;
        if (filter === 'active') query.isCompleted = false;
        if (filter === 'completed') query.isCompleted = true;

        const todos = await Todo.find(query).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: todos });
    } catch (error) {
        res.status(500).json({ success: false, error: "Server Error" });
    }
});

// 2. POST: Create a new todo
router.post('/', async (req, res) => {
    try {
        const { userId, title } = req.body;
        const newTodo = new Todo({ userId, title });
        const savedTodo = await newTodo.save();
        res.status(201).json({ success: true, data: savedTodo });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ success: false, error: messages.join(', ') });
        }
        res.status(500).json({ success: false, error: "Server Error" });
    }
});

// 3. PATCH: Toggle completion status
router.patch('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { isCompleted } = req.body; 
        
        const updatedTodo = await Todo.findByIdAndUpdate(
            id, 
            { isCompleted }, 
            { new: true, runValidators: true }
        );
        
        if (!updatedTodo) return res.status(404).json({ success: false, error: "Todo not found" });
        res.status(200).json({ success: true, data: updatedTodo });
    } catch (error) {
        res.status(500).json({ success: false, error: "Server Error" });
    }
});

// 4. DELETE: Remove a todo
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deletedTodo = await Todo.findByIdAndDelete(id);
        
        if (!deletedTodo) return res.status(404).json({ success: false, error: "Todo not found" });
        res.status(200).json({ success: true, message: "Todo deleted" });
    } catch (error) {
        res.status(500).json({ success: false, error: "Server Error" });
    }
});

// 5. Get tasks for a specific user
router.get('/user/:id', async (req, res) => {
    // FIX 1: Destructure the id from req.params
    const { id } = req.params;

    try {
        // FIX 2: Use .find() instead of .findById() to search by userId
        // Also added .sort() so it matches your GET / route behavior
        const userTasks = await Todo.find({ userId: id }).sort({ createdAt: -1 });

        // FIX 3: Return consistent response format
        return res.status(200).json({ success: true, data: userTasks });
    } catch (error) {
        console.log("Error fetching user tasks:", error); // FIX 4: Log BEFORE returning
        return res.status(500).json({ success: false, error: "Server Error" });
    }
});

module.exports = router;