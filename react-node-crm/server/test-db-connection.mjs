import pg from 'pg';
const { Client } = pg;

// Try with connection string
const connectionString = 'postgresql://crm_user:crm_password@localhost:5433/crm_db';

const client = new Client({
    connectionString,
});

async function testConnection() {
    try {
        console.log('Attempting to connect with connection string:', connectionString);
        await client.connect();
        console.log('✅ Successfully connected to PostgreSQL!');
        const res = await client.query('SELECT version()');
        console.log('PostgreSQL version:', res.rows[0].version);
        await client.end();
    } catch (err) {
        console.error('❌ Connection error:', err.message);
        console.error('Error code:', err.code);
        console.error('Full error:', err);
    }
}

testConnection();
