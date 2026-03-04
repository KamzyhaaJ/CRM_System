const { Client } = require('pg');

const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'crm_user',
    password: 'crm_password',
    database: 'crm_db',
});

async function testConnection() {
    try {
        await client.connect();
        console.log('✅ Successfully connected to PostgreSQL!');
        const res = await client.query('SELECT version()');
        console.log('PostgreSQL version:', res.rows[0].version);
        await client.end();
    } catch (err) {
        console.error('❌ Connection error:', err.message);
        console.error('Full error:', err);
    }
}

testConnection();
