import { sql } from '../config/db';
import { User } from '../types';

export const userRepository = {
  async findByEmail(email: string): Promise<User | null> {
    const rows = await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`;
    return (rows[0] as User) ?? null;
  },

  async create(email: string, passwordHash: string): Promise<User> {
    const rows = await sql`
      INSERT INTO users (email, password_hash)
      VALUES (${email}, ${passwordHash})
      RETURNING *
    `;
    return rows[0] as User;
  },
};
