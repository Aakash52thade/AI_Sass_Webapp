import express from "express";
import cors from 'cors' // use for backend frontend communication
import 'dotenv/config';
// import {neon} = require={}
import {clerkMiddleware, requireAuth} from '@clerk/express'
import aiRouter from "./routes/aiRoutes.js";
import { testConnection } from "./config/db.js";
import connectCloudinary from './config/cloudinary.js'
import userRouter from "./routes/userRoutes.js";

const app = express();

await connectCloudinary();

//middleware
app.use(cors())
app.use(express.json()) //using this=> All the request will be parse using json method
app.use(clerkMiddleware()); //this middleware attach all auth object with each request and authenticate the request

//route
app.get("/", (req, res) => res.send('Server is Live!'))

//home route is not protected. it's public because it's right before requireAuth();
//now we protect our routes after requireAuth() we right any route it will automatically protected
app.use(requireAuth());
app.use('/api/ai', aiRouter);
app.use('/api/user', userRouter)

const PORT = process.env.PORT || 4000;

app.listen(PORT, async () => {
    console.log(`server is running on port ${PORT}`);
    
    // Test database connection
    await testConnection();
})

//Database
// Database
// Now we connect our backend server with a database.
// To store AI-generated content data, we use Neon — a fully managed, serverless
// PostgreSQL database built for modern applications.
// It helps developers build scalable and reliable apps faster.
// It comes with features like branching and auto-scaling,
// which simplify development and database management.
