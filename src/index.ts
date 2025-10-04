import express from "express";
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import userRoutes from './route.js';

dotenv.config();

const connectDB = async() => {
    try {
        mongoose.connect(process.env.MONGO_URI as string, {
            dbName: "Spotify"
        });
        console.log("MongoDB Connected");
    } catch (error) {
        console.log("Error connecting monogdb: ", error);
    }
}

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.use('/api/v1', userRoutes);

app.get('/', (req, res) => {
    res.send("Backend is running fine");
})

app.listen(PORT, ()=> {
    console.log(`Server is running on port : ${PORT}`);
    connectDB();
})