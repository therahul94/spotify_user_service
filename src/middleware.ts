import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { User, type IUser } from "./model.js";

export interface AuthenticatedRequest extends Request {
    /*
        With user?: IUser | null, the property is optional, meaning AuthenticatedRequest is 
        still compatible with Request (you're just adding an optional property). 
        Without ?, you're saying every AuthenticatedRequest must have a user, 
        which breaks compatibility with the base Request type.
    */
    user?: IUser | null
}

export const isAuth = async(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const token = req.headers.token as string;

        if( !token ) {
            res.status(403).json({ message: "Authentication failed! Please login" });
            return;
        }

        const decodedToken = jwt.verify(token, process.env.TOKEN_SEC as string) as JwtPayload;

        if( !decodedToken._id ) {
            res.status(403).json({ message: "Invalid Token" })
            return;
        }

        const user = await User.findOne({ _id: decodedToken._id }).select("-password");
        if(!user) {
            res.status(403).json({ message: "User not found" });
            return;
        }

        req.user = user;
        next();

    } catch (error: any) {
        if(error.message === "JsonWebTokenError") {
            res.status(401).json({ message: "Invalid Token! Please login" });
            return;
        }else if(error.message === "TokenExpiredError") {
            res.status(401).json({ message: "Token expired! Please login" });
            return;
        } else
            res.status(403).json({ message: "Authentication failed! Please login" });
            return;
    }
}