import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

// Test database connection
export const testConnection = async () => {
    try {
        await sql`SELECT 1`;
        console.log('Database connected successfully');
    } catch (error) {
        console.error('Database connection failed:', error);
    }
};

export default sql;