import type { NextFunction, Request, Response } from "express";
import cloudinary from "../cloudinary.ts";
import path from "node:path";
import fs from "node:fs";
import createHttpError from "http-errors";
// 1. Import necessary functions for ES Modules
import { fileURLToPath } from "node:url";
import bookModel from "./bookModel.ts";
import { AuthRequest } from "src/middleware/authinticate.ts";

// Resolve uploads directory relative to this file to: ./public/data/uploads at project root
const uploadDirUrl = new URL("../../../public/data/uploads", import.meta.url);
const uploadDir = fileURLToPath(uploadDirUrl);

const createBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
        
        // Validate files
        if (!files?.coverImage?.[0]) {
            return next(createHttpError(400, "Cover image is required"));
        }
        
        const coverImage = files.coverImage[0];
        const mimeType = coverImage.mimetype.split("/")[1];
        
        // Build absolute path to the uploaded file in ./public/data/uploads
        const filePath = path.join(uploadDir, coverImage.filename);
        
        // Upload with proper type
        const uploadResult = await cloudinary.uploader.upload(filePath, {
            filename_override: coverImage.filename,
            folder: "book-covers",
            ...(mimeType && { format: mimeType }), // Only add format if mimeType exists
        });

        const bookFileName = files.file?.[0]?.filename;
        if (!bookFileName) {
            return next(createHttpError(400, "Book file is required"));
        }
        const bookFilePath = path.join(uploadDir, bookFileName);
        const bookUploadResult = await cloudinary.uploader.upload(bookFilePath, {
            resource_type: "raw",
            filename_override: bookFileName,
            folder: "books-pdfs",
            format: "pdf",
        });
        const _req = req as AuthRequest;

        const newBook = await bookModel.create({
            title: req.body.title,
            genre: req.body.genre,
            author: _req.userId, // Assuming req.userId holds the authenticated user's ID
            coverImage: uploadResult.secure_url,
            file: bookUploadResult.secure_url,
        });

        //delete uploaded files
        try{
            await fs.promises.unlink(filePath);
        await fs.promises.unlink(bookFilePath);
        console.log("Temporary files deleted");
        } catch (error) {
            console.error("Error deleting temporary files:", error);
        }

        res.status(201).json({
            message: "Upload successful", 
            url: uploadResult.secure_url,
            id: newBook._id
        });
        
    } catch (error) {
        console.error("Upload error:", error);
        return next(createHttpError(500, "Error uploading file"));
    }
};

const updateBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { title, genre } = req.body;
        const bookId = req.params.bookId; // Fixed: removed destructuring
        
        // Find the book by ID
        const book = await bookModel.findOne({ _id: bookId });
        if (!book) {
            return next(createHttpError(404, "Book not found"));
        }
        
        // Check access rights
        const _req = req as AuthRequest;
        if (book.author.toString() !== _req.userId) {
            return next(createHttpError(403, "You do not have permission to update this book"));
        }
        
        // Check if files exist
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
        let completeCoverImage = "";
        
        if (files?.coverImage?.[0]) {
            const coverImage = files.coverImage[0];
            const mimeType = coverImage.mimetype.split("/")[1];
            const filePath = path.join(uploadDir, coverImage.filename); // Fixed: use path.join
            
            // Upload new cover image
            const uploadResult = await cloudinary.uploader.upload(filePath, {
                folder: "book-covers",
                filename_override: coverImage.filename,
                ...(mimeType && { format: mimeType }), // Only add format if mimeType exists
            });
            
            completeCoverImage = uploadResult.secure_url;
            
            // Delete old cover image from Cloudinary if exists
            if (book.coverImage) {
                const publicId = book.coverImage.split('/').slice(-2).join('/').split('.')[0];
                await cloudinary.uploader.destroy(`book-covers/${publicId}`);
            }
            
            // Delete local file
            await fs.promises.unlink(filePath);
        }
        
        // Check if book file exists
        let completeBookFile = "";
        if (files?.file?.[0]) {
            const bookFile = files.file[0];
            const bookFilePath = path.join(uploadDir, bookFile.filename); // Fixed: use path.join
            
            // Upload new book PDF
            const bookUploadResult = await cloudinary.uploader.upload(bookFilePath, {
                resource_type: "raw",
                folder: "book-pdfs",
                filename_override: bookFile.filename,
                format: "pdf",
            });
            
            completeBookFile = bookUploadResult.secure_url;
            
            // Delete old PDF from Cloudinary if exists
            if (book.file) {
                const publicId = book.file.split('/').slice(-2).join('/');
                await cloudinary.uploader.destroy(`book-pdfs/${publicId}`, { resource_type: "raw" });
            }
            
            // Delete local file
            await fs.promises.unlink(bookFilePath);
        }
        
        // Update book in database
        const updatedBook = await bookModel.findOneAndUpdate(
            { _id: bookId },
            {
                title: title || book.title, // Keep old value if not provided
                genre: genre || book.genre,
                coverImage: completeCoverImage || book.coverImage,
                file: completeBookFile || book.file,
            },
            { new: true }
        );
        
        res.status(200).json({
            message: "Book updated successfully",
            data: updatedBook
        });
        
    } catch (error) {
        console.error("Update error:", error);
        return next(createHttpError(500, "Error updating book"));
    }
};

const listBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const books = await bookModel.find().populate('author', 'name email');  
        res.status(200).json({
            message: "Books retrieved successfully",
            data: books
        });
    }
    catch (error) {
        console.error("Get books error:", error);
        return next(createHttpError(500, "Error retrieving books"));
    }
};

const getSingleBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const bookId = req.params.bookId;
        const book = await bookModel.findById(bookId).populate('author', 'name email');  
        if (!book) {
            return next(createHttpError(404, "Book not found"));
        }
        res.status(200).json({
            message: "Book retrieved successfully",
            data: book
        }); 
    } catch (error) {
        console.error("Get book error:", error);
        return next(createHttpError(500, "Error retrieving book"));
    }
};

const deleteBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const bookId = req.params.bookId;
        const book = await bookModel.findById(bookId);
        if (!book) {
            return next(createHttpError(404, "Book not found"));
        }
        const _req = req as AuthRequest;
        if (book.author.toString() !== _req.userId) {
            return next(createHttpError(403, "You do not have permission to delete this book"));
        }
        try {
        const coverpublicId = book.coverImage.split('/').slice(-2).join('/').split('.')[0];
        await cloudinary.uploader.destroy(`book-covers/${coverpublicId}`);
        const bookpublicId = book.file.split('/').slice(-2).join('/');
        await cloudinary.uploader.destroy(`book-pdfs/${bookpublicId}`, { resource_type: "raw" });
        } catch (error) {
            console.error("Error deleting files from Cloudinary:", error);
        }
        await bookModel.deleteOne({ _id: bookId });
        res.sendStatus(204);
    } catch (error) {
        console.error("Delete book error:", error);
        return next(createHttpError(500, "Error deleting book"));
    }
}; 

export { createBook , updateBook, listBooks, getSingleBooks, deleteBook};