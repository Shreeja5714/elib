import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import userModle from "./userModle.ts";
import bcrypt from 'bcrypt';
import pkg from 'jsonwebtoken';
const { sign } = pkg;
import { config } from "../config.ts";
const CreateUser = async (req : Request,res : Response,next: NextFunction) => {
    
    const {name, email, password} = req.body;
//validation
if(!name || !email || !password) {
    const error = createHttpError(400, 'All fields are required');
    return next(error) ;
}
//Database call

const user = await userModle.findOne({ email });
if(user){
    const error = createHttpError(409, 'User already exists');
    return next(error);
}
//process
//  pasword hashing
const hashedPassword = await  bcrypt.hash(password,4);
const newUser = await userModle.create({
    name,
    email,
    password: hashedPassword,
});
//token generation
const token = sign({
    sub: newUser._id}, 
    config.jwtSecret as string,
    {expiresIn:'7d'}
);

//response

    res.json({accessToken: token });
}
export {CreateUser};