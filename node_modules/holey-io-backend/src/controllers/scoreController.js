const Score = require('../models/Score');

// @desc    Get top scores
// @route   GET /api/scores
// @access  Public
const getScores = async (req, res, next) => {
    try {
        const scores = await Score.find().sort({ score: -1 }).limit(10);
        res.status(200).json({
            success: true,
            data: scores
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add new score
// @route   POST /api/scores
// @access  Public
const addScore = async (req, res, next) => {
    try {
        const { playerName, score } = req.body;
        
        const newScore = await Score.create({
            playerName,
            score
        });

        res.status(201).json({
            success: true,
            data: newScore
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getScores,
    addScore
};
