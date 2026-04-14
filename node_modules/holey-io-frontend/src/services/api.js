import axios from 'axios';

const API_URL = 'http://localhost:5000/api/scores';

export const getLeaderboard = async () => {
    try {
        const response = await axios.get(API_URL);
        return response.data.data;
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        return [];
    }
};

export const saveScore = async (playerName, score) => {
    try {
        const response = await axios.post(API_URL, { playerName, score });
        return response.data.success;
    } catch (error) {
        console.error('Error saving score:', error);
        return false;
    }
};
