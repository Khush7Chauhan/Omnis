import crypto from "node:crypto";
import bcrypt from "bcrypt";
import httpStatus from "http-status";
import { Meeting } from "../models/meeting.model.js";
import { User } from "../models/user.model.js";
const login = async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: "Please Provide" });
    }
    try {
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User Not Found" });
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (isPasswordCorrect) {
            const token = crypto.randomBytes(20).toString("hex");
            user.token = token;
            await user.save();
            return res.status(httpStatus.OK).json({ token });
        }
        return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid Username or password" });
    }
    catch (error) {
        return res.status(500).json({ message: `Something went wrong ${error}` });
    }
};
const register = async (req, res) => {
    const { name, username, password } = req.body;
    try {
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(httpStatus.FOUND).json({ message: "User already exists" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            username,
            password: hashedPassword
        });
        await newUser.save();
        return res.status(httpStatus.CREATED).json({ message: "User Registered" });
    }
    catch (error) {
        return res.json({ message: `Something went wrong ${error}` });
    }
};
const getUserHistory = async (req, res) => {
    const { token } = req.query;
    try {
        const user = await User.findOne({ token });
        const meetings = await Meeting.find({ user_id: user.username });
        const history = meetings.map((meeting) => ({
            _id: meeting._id.toString(),
            user_id: meeting.user_id,
            meetingCode: meeting.meetingCode,
            date: meeting.date.toISOString(),
            __v: meeting.__v
        }));
        return res.json(history);
    }
    catch (error) {
        return res.json({ message: `Something went wrong ${error}` });
    }
};
const addToHistory = async (req, res) => {
    const { token, meeting_code } = req.body;
    try {
        const user = await User.findOne({ token });
        const newMeeting = new Meeting({
            user_id: user.username,
            meetingCode: meeting_code
        });
        await newMeeting.save();
        return res.status(httpStatus.CREATED).json({ message: "Added code to history" });
    }
    catch (error) {
        return res.json({ message: `Something went wrong ${error}` });
    }
};
export { login, register, getUserHistory, addToHistory };
