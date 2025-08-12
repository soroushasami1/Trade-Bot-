require('dotenv').config();
const config = require('config');

module.exports.decode = () => {
    const finalConfig = replaceEnvVars(config.util.toObject());
    return finalConfig
}

function replaceEnvVars(config) {
    return JSON.parse(JSON.stringify(config), (_, value) => {
        if (typeof value === 'string' && value.startsWith('${') && value.endsWith('}')) {
            const envVar = value.slice(2, -1);
            return process.env[envVar] || value;
        }
        return value;
    });
}