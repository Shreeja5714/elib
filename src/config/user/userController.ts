import { NextFunction, Request, Response } from "express";
import createHttpError from "http-errors";
import userModle from "./userModle.ts";
import bcrypt from 'bcrypt';
import pkg from 'jsonwebtoken';
const { sign } = pkg;
import { config } from "../config.ts";
import { User } from "./usertype.ts";
const CreateUser = async (req : Request,res : Response,next: NextFunction) => {
    
    const {name, email, password} = req.body;
//validation
if(!name || !email || !password) {
    const error = createHttpError(400, 'All fields are required');
    return next(error) ;
}
//Database call
try {
const user = await userModle.findOne({ email });
if(user){
    const error = createHttpError(409, 'User already exists');
    return next(error);
// eslint-disable-next-line @typescript-eslint/no-unused-vars
}}catch(err){
    return next(createHttpError(500, 'Error checking existing user'));
}
//process
//  pasword hashing
const hashedPassword = await  bcrypt.hash(password,4);
let newUser : User;
try{
newUser = await userModle.create({
    name,
    email,
    password: hashedPassword,
});
// eslint-disable-next-line @typescript-eslint/no-unused-vars
}catch(err){
    return next (createHttpError(500, 'Error creating user'));}
//token generation
try {
    const token = sign({
    sub: newUser._id}, 
    config.jwtSecret as string,
    {expiresIn:'7d'}
);

//response

    res.status(201).json({accessToken: token });
// eslint-disable-next-line @typescript-eslint/no-unused-vars
} catch (err) {
    return next(createHttpError(500, 'Error generating token'));
}
};
const logInUser = async (req : Request,res : Response,next: NextFunction) => {
    res.json({message: 'ok user'})
}
export {CreateUser, logInUser};