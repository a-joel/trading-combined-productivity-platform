const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const { Project, TimeEntry } = require("../../models/productivity-models/timeTracking"); 

// Helper to get user ID
const getUserId = (req) => {
  console.log("req.user:", req.user); 
  return req.user?.id || req.user?._id || "64f1a2b3c4d5e6f7a8b9c0d1"; 
};

// ---------------------------------------------------------
// 1. CREATE TIME ENTRY (POST)
// ---------------------------------------------------------
router.post('/entries', async (req, res) => {
    try {
        const userId = getUserId(req);
        const { startTime, endTime, description, project } = req.body;

        // FIX: Added !description to prevent .trim() crash on undefined
        if (!startTime || !endTime || !description) {
            return res.status(400).json({ 
                success: false, 
                error: "Start time, end time, and description are required." 
            });
        }

        // If a project is provided, verify it belongs to the user
        if (project) {
            const projectExists = await Project.findOne({ _id: project, user: userId });
            if (!projectExists) {
                return res.status(403).json({ success: false, error: "Invalid project or unauthorized." });
            }
        }

        const newTimeEntry = new TimeEntry({
            user: userId,
            project: project || null,
            startTime: new Date(startTime),
            endTime: new Date(endTime),
            description: description.trim() // Now safe to call .trim()
        });

        const savedEntry = await newTimeEntry.save();
        const populatedEntry = await TimeEntry.findById(savedEntry._id).populate('project', 'name color');

        return res.status(201).json({
            success: true,
            message: "Time entry saved successfully",
            data: populatedEntry
        });

    } catch (error) {
        console.error("❌ Error saving time entry:", error);
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ success: false, error: error.message });
        }
        
        return res.status(500).json({ success: false, error: "Internal server error" });
    }
});

// ---------------------------------------------------------
// 2. GET WORK HOURS (For Calendar & Statistics)
// ---------------------------------------------------------
router.get('/entries', async (req, res) => {
    try {
        // 1. Safely get User ID
        const rawUserId = req.user?.id || req.user?._id || "64f1a2b3c4d5e6f7a8b9c0d1";
        
        if (!mongoose.Types.ObjectId.isValid(rawUserId)) {
            return res.status(400).json({ success: false, error: "Invalid User ID format." });
        }
        const userId = rawUserId;

        // 2. Extract Query Parameters
        const { range = 'this_month', projectId } = req.query;

        // 3. Calculate Date Boundaries (UTC)
        const now = new Date();
        let startDate, endDate;

        switch (range) {
            case 'today':
                startDate = new Date(now.setUTCHours(0, 0, 0, 0));
                endDate = new Date(now.setUTCHours(23, 59, 59, 999));
                break;
            case 'this_week':
                const day = now.getUTCDay();
                startDate = new Date(now);
                startDate.setUTCDate(now.getUTCDate() - day); 
                startDate.setUTCHours(0, 0, 0, 0);
                endDate = new Date(startDate);
                endDate.setUTCDate(startDate.getUTCDate() + 6);
                endDate.setUTCHours(23, 59, 59, 999);
                break;
            case 'this_month':
                startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
                endDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59, 999));
                break;
            case 'previous_month':
                startDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
                endDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0, 23, 59, 59, 999));
                break;
            case 'this_year':
                startDate = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
                endDate = new Date(Date.UTC(now.getUTCFullYear(), 11, 31, 23, 59, 59, 999));
                break;
            default:
                startDate = new Date(0);
                endDate = new Date();
        }

        // 4. Build Aggregation Pipeline
        const pipeline = [];

        pipeline.push({
            $match: {
                user: new mongoose.Types.ObjectId(userId),
                startTime: { $gte: startDate, $lte: endDate },
                endTime: { $exists: true, $ne: null } 
            }
        });

        if (projectId && mongoose.Types.ObjectId.isValid(projectId)) {
            pipeline.push({
                $match: { project: new mongoose.Types.ObjectId(projectId) }
            });
        }

        pipeline.push({
            $lookup: {
                from: 'projects', 
                localField: 'project',
                foreignField: '_id',
                as: 'projectData'
            }
        });

        pipeline.push({
            $addFields: {
                durationHours: {
                    $divide: [{ $subtract: ["$endTime", "$startTime"] }, 3600000] 
                },
                projectName: {
                    $ifNull: [{ $arrayElemAt: ["$projectData.name", 0] }, "No Project"]
                },
                projectColor: {
                    $ifNull: [{ $arrayElemAt: ["$projectData.color", 0] }, "#9ca3af"] 
                }
            }
        });

        pipeline.push({
            $group: {
                _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$startTime" }
                },
                totalHours: { $sum: "$durationHours" },
                entries: {
                    $push: {
                        _id: "$_id",
                        description: "$description",
                        startTime: "$startTime",
                        endTime: "$endTime",
                        durationHours: "$durationHours",
                        projectName: "$projectName",
                        projectColor: "$projectColor"
                    }
                }
            }
        });

        pipeline.push({ $sort: { _id: 1 } });

        // 5. Execute Query
        const results = await TimeEntry.aggregate(pipeline);

        // 6. Format Response for Frontend
        const formattedData = results.map(day => ({
            date: day._id,
            totalHours: parseFloat(day.totalHours.toFixed(2)), 
            entries: day.entries.sort((a, b) => new Date(a.startTime) - new Date(b.startTime)) 
        }));

        const grandTotalHours = formattedData.reduce((sum, day) => sum + day.totalHours, 0);

        return res.status(200).json({
            success: true,
            message: "Work hours retrieved successfully",
            data: {
                grandTotalHours: parseFloat(grandTotalHours.toFixed(2)),
                dailyBreakdown: formattedData
            }
        });

    } catch (error) {
        console.error("❌ Error fetching work hours:", error); 
        return res.status(500).json({ 
            success: false, 
            error: "Internal server error",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;