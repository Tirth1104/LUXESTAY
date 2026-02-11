const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '../data');

class JsonDb {
    constructor(filename) {
        this.filepath = path.join(DATA_DIR, `${filename}.json`);
    }

    _read() {
        if (!fs.existsSync(this.filepath)) {
            return [];
        }
        const data = fs.readFileSync(this.filepath, 'utf-8');
        return data ? JSON.parse(data) : [];
    }

    _write(data) {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        fs.writeFileSync(this.filepath, JSON.stringify(data, null, 2));
    }

    async find(query = {}) {
        const items = this._read();
        if (Object.keys(query).length === 0) return items;

        return items.filter(item => {
            return Object.keys(query).every(key => item[key] === query[key]);
        });
    }

    async findOne(query) {
        const items = this._read();
        return items.find(item => {
            return Object.keys(query).every(key => item[key] === query[key]);
        });
    }

    async findById(id) {
        const items = this._read();
        return items.find(item => item._id === id);
    }

    async create(data) {
        const items = this._read();
        const newItem = {
            _id: crypto.randomUUID(),
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        items.push(newItem);
        this._write(items);
        return newItem;
    }

    async update(id, updates) {
        const items = this._read();
        const index = items.findIndex(item => item._id === id);

        if (index === -1) return null;

        items[index] = {
            ...items[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        this._write(items);
        return items[index];
    }

    async delete(id) {
        const items = this._read();
        const filteredItems = items.filter(item => item._id !== id);

        if (items.length === filteredItems.length) return false;

        this._write(filteredItems);
        return true;
    }

    // Helper to simulate Mongoose's deleteOne on a document instance
    // Usage: const doc = db.findById(id); db.deleteOne(doc._id);
    async deleteOne(query) {
        const item = await this.findOne(query);
        if (item) {
            return await this.delete(item._id);
        }
        return false;
    }
}

module.exports = JsonDb;
