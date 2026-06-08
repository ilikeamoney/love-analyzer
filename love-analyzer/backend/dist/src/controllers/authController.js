"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.register = void 0;
const User_1 = __importDefault(require("../models/User"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const register = async (req, res) => {
    try {
        const { member_id, member_pw, member_gen, partner_gen } = req.body;
        const existingUser = await User_1.default.findByMemberId(member_id);
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const saltRounds = 10;
        const hashedPw = await bcrypt_1.default.hash(member_pw, saltRounds);
        await User_1.default.create({
            member_id,
            member_pw: hashedPw,
            member_gen,
            partner_gen
        });
        res.status(201).json({ message: 'User registered successfully' });
    }
    catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { member_id, member_pw } = req.body;
        const user = await User_1.default.findByMemberId(member_id);
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const match = await bcrypt_1.default.compare(member_pw, user.member_pw);
        if (!match) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        res.status(200).json({
            message: 'Login successful',
            user: {
                id: user.id,
                member_id: user.member_id,
                member_gen: user.member_gen,
                partner_gen: user.partner_gen
            }
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
exports.login = login;
