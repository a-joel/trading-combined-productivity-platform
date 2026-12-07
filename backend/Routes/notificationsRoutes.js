const express = require('express');
const router = express.Router();
const Notification = require('../models/notificationSchema');

router.get('/all-notification', async (req, res) => {
    const { id } = req.params;
    try {
        allNotifications = await Notification.find({userId: id});
        console.log(allNotifications);
        return res.send(allNotifications);
        
    } catch (error) {
        console.log(error);
        return res.status(500).send(error)
        
    }
})

// 1. GET: Fetch notifications (using userId from query params)
router.get('/', async (req, res) => {
    try {
        const { userId } = req.query; // 👈 Get userId from URL query

        if (!userId) {
            return res.status(400).json({ success: false, error: "userId is required" });
        }

        const notifications = await Notification.find({ userId })
            .sort({ createdAt: -1 })
            .limit(20);
            
        const unreadCount = await Notification.countDocuments({ 
            userId, 
            isRead: false 
        });

        res.status(200).json({ 
            success: true, 
            data: notifications, 
            unreadCount 
        });
    } catch (error) {
        console.error("Notification GET Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 2. PATCH: Mark specific notification as read (using userId from body)
router.patch('/:id/read', async (req, res) => {
    try {
        const { userId } = req.body; // 👈 Get userId from request body

        if (!userId) {
            return res.status(400).json({ success: false, error: "userId is required" });
        }

        const updated = await Notification.findOneAndUpdate(
            { _id: req.params.id, userId }, // 👈 Match both ID and userId
            { isRead: true },
            { new: true }
        );
        
        if (!updated) return res.status(404).json({ success: false, error: "Not found" });
        res.status(200).json({ success: true, data: updated });
    } catch (error) {
        console.error("Notification PATCH Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 3. PATCH: Mark ALL notifications as read
router.patch('/read-all', async (req, res) => {
    try {
        const { userId } = req.body; // 👈 Get userId from request body

        if (!userId) {
            return res.status(400).json({ success: false, error: "userId is required" });
        }

        await Notification.updateMany(
            { userId, isRead: false },
            { isRead: true }
        );
        
        res.status(200).json({ success: true, message: "All marked as read" });
    } catch (error) {
        console.error("Notification READ-ALL Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST: Create a new notification (For testing/Postman)
router.post('/', async (req, res) => {
    try {
        const { userId, title, message, type, link } = req.body;

        // 1. Basic validation
        if (!userId || !title || !message) {
            return res.status(400).json({ 
                success: false, 
                error: "userId, title, and message are required" 
            });
        }

        // 2. Create the notification object
        const newNotification = new Notification({
            userId,
            title,
            message,
            type: type || 'info', // Defaults to 'info' if not provided
            link: link || '#'     // Defaults to '#' if not provided
        });

        // 3. Save to database
        const savedNotification = await newNotification.save();

        // 4. Send success response
        res.status(201).json({ 
            success: true, 
            data: savedNotification 
        });

    } catch (error) {
        console.error("Create Notification Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;