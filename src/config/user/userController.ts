import { NextFunction, Request, Response } from "express";

const CreateUser = (req : Request,res : Response,next: NextFunction) => {
    res.json({message:"User Created Successfully"});
}
export {CreateUser};