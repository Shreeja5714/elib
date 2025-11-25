import type { NextFunction, Request, Response } from "express";
import cloudinary from "../cloudinary.ts";
import path from "node:path";
import fs from "node:fs";
import createHttpError from "http-errors";
// 1. Import necessary functions for ES Modules
import { fileURLToPath } from "node:url";
import bookModel from "./bookModel.ts";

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
        console.log("Book upload successful:", bookUploadResult.secure_url);    
        console.log("Upload successful:", uploadResult.secure_url);
        //@ts-ignore
        console.log("userId:", req.userId);
        
        const newBook = await bookModel.create({
            title: req.body.title,
            genre: req.body.genre,
            author: "69187aece5504b45091ca3a9", // Assuming req.userId holds the authenticated user's ID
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

export { createBook };