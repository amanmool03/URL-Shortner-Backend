export interface User {
  id: number;
  email: string;
  fullName: string;
  createdAt: Date;
}

export interface CreateUserInput {
  email: string;
  fullName: string;
}
