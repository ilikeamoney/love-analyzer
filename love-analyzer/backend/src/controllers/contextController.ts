import { Request, Response } from 'express';
import * as aiService from '../services/aiService';
import db from '../config/db';

export const analyze = async (req: Request, res: Response) => {
  try {
    const { member_id, communication } = req.body;

    const analysisResult = await aiService.analyzeChat(Number(member_id), communication);
    const totalScore = analysisResult.overall.overall_chance;

    const [result]: any = await db.execute(
      'INSERT INTO context (member_id, communication, analysis_result, total_score) VALUES (?, ?, ?, ?)',
      [member_id, communication, JSON.stringify(analysisResult), totalScore]
    );

    res.status(200).json({
      id: result.insertId,
      analysis: analysisResult
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ message: 'Internal server error during analysis' });
  }
};

export const getHistory = async (req: Request, res: Response) => {
  try {
    const { member_id } = req.params;
    const [rows]: any = await db.execute(
      'SELECT * FROM context WHERE member_id = ? ORDER BY created_at DESC',
      [member_id]
    );
    res.status(200).json(rows);
  } catch (error) {
    console.error('History fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
