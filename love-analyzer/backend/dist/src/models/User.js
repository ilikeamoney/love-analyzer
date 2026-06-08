"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class User {
    static async create(memberData) {
        const { member_id, member_pw, member_gen, partner_gen } = memberData;
        const [result] = await db_1.default.execute('INSERT INTO member (member_id, member_pw, member_gen, partner_gen) VALUES (?, ?, ?, ?)', [member_id, member_pw, member_gen, partner_gen]);
        return result;
    }
    static async findByMemberId(member_id) {
        const [rows] = await db_1.default.execute('SELECT * FROM member WHERE member_id = ?', [member_id]);
        return rows[0] || null;
    }
}
exports.default = User;
