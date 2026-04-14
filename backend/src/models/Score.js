const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
    playerName: {
        type: String,
        required: [true, 'Please add a player name'],
        trim: true,
        maxLength: [20, 'Name cannot be more than 20 characters']
    },
    score: {
        type: Number,
        required: [true, 'Please add a score'],
        default: 0
    },
    date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Score', scoreSchema);
