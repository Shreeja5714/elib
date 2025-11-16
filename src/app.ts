import express from 'express';
import globalErrorHandler from './middleware/GlobalErrorHandler.ts';
import createHttpError from 'http-errors';
import userRouter from './config/user/userRouter.ts';
import bookRouter from './config/book/bookRouter.ts';
const app = express();
app.use(express.json());
//Routs
//http methods: get , post , put , delete
app.get('/',(req,res,next)=>{
    throw new Error('Something went wrong!');
    const error = createHttpError(400, 'Bad Request Example');
    throw error;
    res.json({message:"Welcome to the API" });
});

//register user router
app.use('/api/users', userRouter);
app.use('/api/books', bookRouter);
//global error handling
app.use(globalErrorHandler);
export default app;