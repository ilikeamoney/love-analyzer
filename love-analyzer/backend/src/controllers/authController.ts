import { Request, Response } from 'express';
import User from '../models/User';
import bcrypt from 'bcrypt';

export const register = async (req: Request, res: Response) => {
  try {
    const { member_id, member_pw, member_gen, partner_gen } = req.body;

    const existingUser = await User.findByMemberId(member_id);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const saltRounds = 10;
    const hashedPw = await bcrypt.hash(member_pw, saltRounds);

    await User.create({
      member_id,
      member_pw: hashedPw,
      member_gen,
      partner_gen
    });

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { member_id, member_pw } = req.body;

    const user = await User.findByMemberId(member_id);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(member_pw, user.member_pw);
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
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
