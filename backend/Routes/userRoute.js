const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const router = express.Router();

const User = require("../models/userModel");

// Validation function
const validateUserInput = (name, username, email, password) => {
  const errors = [];
  
  // Name validation
  if (!name || name.length < 2) {
    errors.push('Name must be at least 2 characters long');
  }
  
  // Username validation
  if (!username || username.length < 3) {
    errors.push('Username must be at least 3 characters long');
  }
  if (username && !/^[a-zA-Z0-9_]+$/.test(username)) {
    errors.push('Username can only contain letters, numbers, and underscores');
  }
  
  // Email validation
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Please provide a valid email address');
  }
  
  // Password validation
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  if (password && !/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
    errors.push('Password must contain at least one letter and one number');
  }
  
  return errors;
};


//base rooot for all users
router.get('/', async (req, res) => {
        try{
                const allUsers = await User.find();
                console.log("Users Fetched.");
                return res.status(200).json({message: "Users fetched successfully.", data: allUsers});
        }catch(error) {
                console.log("Error: ", error);
                return res.status(400).send(error);
        }
});

//Register route for registering the new user
router.post('/auth/register', async (req, res) => {
        const {name,username, email, password} = req.body;

        if (!name || name.length < 3 || name.length > 30) {
        console.log("Name can't be empty and must be between 3 to 30 characters");
        return res.status(400).json({
            message: "Name can't be empty and must be between 3 to 30 characters"
        });
    }

    if (!username || username.length < 3 || username.length > 30) {
        console.log("Name can't be empty and must be between 3 to 30 characters");
        return res.status(400).json({
            message: "User name is invalid."
        });
    }

        if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                console.log("Email not valid.");
                return res.status(400).send({message: "Email not valid."});
        }

        if (!password || password.length < 6 || password.length > 50) {
        console.log("Password should be between 6 to 50 characters");
        return res.status(400).json({
            message: "Password should be between 6 to 50 characters"
        });
    }

        try {
                const isEmail = await User.findOne({email});
                if(isEmail) {
                        console.log("Please login email is already registered.");
                        return res.status(400).json({message: "Please login email is already registered."});                        
                }
        
                const isUsername = await User.findOne({username});
                if(isUsername) {
                        console.log("Please choose another username. This usename already taken.");
                        return res.status(400).json({message: "Please choose another username. This usename already taken."});                        
                }

                const hashPassword = await bcrypt.hash(password, 10);

                const newUser = await User.create({
                        name,
                        username,
                        email,
                        password: hashPassword
                });
                newUser.save();

                console.log(newUser);
                return res.status(201).json({message: "Data created.", data: newUser});
                
        }catch(error) {
                console.log(error);
                return res.status(500).json({error});
                
        }
        
});

router.post('/auth/signin', async (req, res) => {
        const { email, password } = req.body;

        if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                console.log("Email not valid.");
                return res.status(400).send({message: "Email not valid."});
        }

        if (!password || password.length < 6 || password.length > 50) {
        console.log("Password should be between 6 to 50 characters");
        return res.status(400).json({
            message: "Password should be between 6 to 50 characters"
        });
    }


    try {
    const isUser = await User.findOne({email});

    if (!isUser) {
      return res.status(400).json({ message: "Email doesn't registered." });
    }

    const decodePassword = await bcrypt.compare(password, isUser.password);

    if (!decodePassword) {
        return res.status(400).json({message: "Password wrong"});
    }
    console.log(process.env.JWT_SECRET_KEY);
    

    const token = await jwt.sign({id: isUser._id, name: isUser.name, username:  isUser.username, email: isUser.email}, process.env.JWT_SECRET_KEY, {expiresIn : '30h'} );

    console.log(token);
    
    return res.status(200).json({data: {
      userId: isUser._id,
        name: isUser.name,
        username:  isUser.username,
        email: isUser.email,
        token: token
    }});

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
});

// ==========================================
// 1. CHECK IF EMAIL IS REGISTERED
// ==========================================
router.post('/auth/check-email', async (req, res) => {
  try {
    const { email } = req.body;

    // Validation
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    // Check if email exists in database
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'This email is not registered.' 
      });
    }

    // Success response
    res.json({ success: true, message: 'Email verified.' });

  } catch (error) {
    console.error('Check-email error:', error);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// ==========================================
// 2. RESET PASSWORD
// ==========================================
router.post('/auth/reset-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    // Validation
    if (!email || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password in database
    user.password = hashedPassword;
    await user.save();

    // Success response
    res.json({ success: true, message: 'Password reset successfully!' });

  } catch (error) {
    console.error('Reset-password error:', error);
    res.status(500).json({ success: false, message: 'Failed to reset password. Please try again.' });
  }
});

module.exports = router;