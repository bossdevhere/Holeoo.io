const express = require('express');
const router = express.Router();
const { getScores, addScore } = require('../controllers/scoreController');

router.route('/')
    .get(getScores)
    .post(addScore);

module.exports = router;
