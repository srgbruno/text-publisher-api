export type JwtPayload = {
  sub: string;
  email: string;
};

export type JwtAuthenticatedUser = {
  id: string;
  email: string;
  createdAt: Date;
};

