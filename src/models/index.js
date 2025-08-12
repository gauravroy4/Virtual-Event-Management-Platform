const dotenv = require('dotenv');
dotenv.config();

const DB_TYPE = process.env.DB_TYPE || 'memory';

let User, Event, Participant;

if (DB_TYPE === 'mongodb') {
    // Uncomment and implement when MongoDB models are ready
    // User = require('./mongoDBModels/user.js');
    // Event = require('./mongoDBModels/event.js');
    // Participant = require('./mongoDBModels/participant.js');
    throw new Error('MongoDB not implemented yet');
} else {
    User = require('./inMemoryModels/user.js');
    Event = require('./inMemoryModels/event.js');
    Participant = require('./inMemoryModels/participant.js');
}

module.exports = { User, Event, Participant };