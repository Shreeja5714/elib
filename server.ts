import app from './src/app.ts';
import { config } from './src/config/config.ts';
import connectDB from './src/config/db.ts';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const startServer = async() => {
    // Ensure uploads directory exists under the project root: ./public/data/uploads
    const uploadDirUrl = new URL('./public/data/uploads', import.meta.url);
    const uploadDir = fileURLToPath(uploadDirUrl);
    try {
        await fs.mkdir(uploadDir, { recursive: true });
        console.log(`Upload directory created at ${uploadDir}`);
    } catch (error) {
        console.error(`Failed to create upload directory: ${error}`);
    }

    // connect database
    await connectDB();
    const PORT = config.port || 3000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    }); 
}
startServer();