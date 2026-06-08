import db from '../config/db';

export interface UserData {
  id?: number;
  member_id: string;
  member_pw: string;
  member_gen: 'M' | 'F';
  partner_gen: 'M' | 'F';
}

class User {
  static async create(memberData: UserData) {
    const { member_id, member_pw, member_gen, partner_gen } = memberData;
    const [result]: any = await db.execute(
      'INSERT INTO member (member_id, member_pw, member_gen, partner_gen) VALUES (?, ?, ?, ?)',
      [member_id, member_pw, member_gen, partner_gen]
    );
    return result;
  }

  static async findByMemberId(member_id: string): Promise<UserData | null> {
    const [rows]: any = await db.execute('SELECT * FROM member WHERE member_id = ?', [member_id]);
    return rows[0] || null;
  }
}

export default User;
