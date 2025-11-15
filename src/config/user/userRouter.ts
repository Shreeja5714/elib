import express from 'express';
import { CreateUser } from './userController.ts';

const userRouter = express.Router();

//router
userRouter.post('/register',CreateUser);
export default userRouter;