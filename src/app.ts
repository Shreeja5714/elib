import express from 'express';
const app = express();
//Routs
//http methods: get , post , put , delete
app.get('/',(req,res)=>{
    res.json({message:"Welcome to the API" });
});


export default app;