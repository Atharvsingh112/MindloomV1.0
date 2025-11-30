// Database utility functions
// Replace this with your actual database implementation (MongoDB, PostgreSQL, etc.)

export interface User {
  userId: string;
  email: string;
  password: string; // hashed
  plan: 'free' | 'paid';
  usage: {
    summaries: number;
    youtube: number;
    flashcards: number;
    mindmaps: number;
    diagrams: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// In-memory database for demo purposes
// TODO: Replace with actual database connection
const users: Map<string, User> = new Map();

export async function getUser(userId: string): Promise<User | null> {
  // TODO: Replace with actual database query
  return users.get(userId) || null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  // TODO: Replace with actual database query
  for (const user of users.values()) {
    if (user.email === email) {
      return user;
    }
  }
  return null;
}

