const crypto = require('crypto');

// Use a fixed key and iv for this example to ensure we can decrypt what we encrypt
// In production, these should be environment variables.
// For now, we generate them from a fixed secret to meet the "must match" requirement reliability.
const SECRET_KEY = crypto.createHash('sha256').update('hotel-management-super-secret-key').digest(); // 32 bytes
const IV_LENGTH = 16;

const encrypt = (text) => {
    if (!text) return null;
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(SECRET_KEY), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    // Store IV with the encrypted text so we can decrypt later
    return iv.toString('hex') + ':' + encrypted.toString('hex');
};

const decrypt = (text) => {
    if (!text) return null;
    try {
        const textParts = text.split(':');
        // If format is not iv:content, return null or handle error
        if (textParts.length < 2) return null;

        const iv = Buffer.from(textParts.shift(), 'hex');
        const encryptedText = Buffer.from(textParts.join(':'), 'hex');
        const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(SECRET_KEY), iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        return decrypted.toString();
    } catch (error) {
        console.error("Decryption failed:", error);
        return null;
    }
};

module.exports = { encrypt, decrypt };
