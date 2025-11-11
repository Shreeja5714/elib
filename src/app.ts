import express from 'express';
import globalErrorHandler from './middleware/GlobalErrorHandler.ts';
import createHttpError from 'http-errors';
const app = express();
//Routs
//http methods: get , post , put , delete
app.get('/',(req,res,next)=>{
    throw new Error('Something went wrong!');
    const error = createHttpError(400, 'Bad Request Example');
    throw error;
    res.json({message:"Welcome to the API" });
});

//global error handling
app.use(globalErrorHandler);
export default app;