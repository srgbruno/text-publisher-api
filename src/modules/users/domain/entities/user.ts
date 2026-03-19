export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly passwordHash: string,
    public readonly createdAt: Date,
  ) {}

  // Prevent accidental leaking in controllers/serializers.
  toSafeObject() {
    return {
      id: this.id,
      email: this.email,
      createdAt: this.createdAt,
    };
  }
}

