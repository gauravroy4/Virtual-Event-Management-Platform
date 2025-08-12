const users = [];
let userIdCounter = 1;

const User = {
    async create(data) {
        const user = { id: userIdCounter++, ...data };
        users.push(user);
        return user;
    },
    async findOne(query) {
        return users.find(u => u.email === query.email);
    },
    async findById(id) {
        return users.find(u => u.id === id);
    },
    async getAll() {
        return users;
    }
};

module.exports = User;