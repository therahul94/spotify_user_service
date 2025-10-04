import type { AuthenticatedRequest } from "./middleware.js";
import { User } from "./model.js";
import TryCatch from "./TryCatch.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const registerUser = TryCatch(async(req, res) => {
    const {name, email, password} = req.body;
    let user = await User.findOne({email});
    if(user) return res.status(400).json({ message: "User already exist" });

    const hashedPassword = await bcrypt.hash(password, 10);

    user = await User.create({
        name, email, password: hashedPassword
    });

    const token = jwt.sign({_id: user._id}, process.env.TOKEN_SEC as string, {
        expiresIn: '7d'
    });

    return res.status(201).json({
        message: "User registered",
        user,
        token
    })
});

export const loginUser = TryCatch(async(req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if(!user) return res.status(404).json({message: "Invalid user"});

    // check if the password is valid or not
    const isValidPassword = await bcrypt.compare(password, user.password);
    if(!isValidPassword) return res.status(400).json({ message: "Invalid user or password" });

    // if password and email is matching then login 1. generate the token and return.
    const token  = jwt.sign({ _id: user._id }, process.env.TOKEN_SEC as string, {
        expiresIn: '7d'
    });

    return res.status(200).json({
        message: "Logged In",
        user,
        token
    })
});

export const myProfile = TryCatch(async(req:AuthenticatedRequest, res) => {
    const user = req.user;
    res.json(user);
})