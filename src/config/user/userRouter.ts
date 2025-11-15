import express from 'express';
import { CreateUser, logInUser } from './userController.ts';

const userRouter = express.Router();

//router
userRouter.post('/register',CreateUser);
userRouter.post('/login',logInUser);
export default userRouter;