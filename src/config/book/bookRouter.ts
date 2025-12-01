import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBook, updateBook, listBooks, getSingleBooks, deleteBook} from './bookController.ts';
import authenticate from '../../middleware/authinticate.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const bookRouter = express.Router();

// Store uploaded files under the project root: ./public/data/uploads
const upload = multer({ 
    dest: path.resolve(__dirname, '../../../public/data/uploads'),
    limits: { fileSize: 3e7 }, //30MB
});
//router
bookRouter.post('/',
    authenticate,
      upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'file', maxCount: 1 }
]),createBook);

bookRouter.patch('/:bookId',
    authenticate,
      upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'file', maxCount: 1 }
]),updateBook);

bookRouter.get('/',listBooks);
bookRouter.get('/:bookId',getSingleBooks);
bookRouter.delete('/:bookId',authenticate,deleteBook);
export default bookRouter;