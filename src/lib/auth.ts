import { SignJWT, jwtVerify } from 'jose';

const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || 'klinrug-fallback-dev-secret-2026'
);

export interface StaffSession {
  id: string;
  name: string;
  phone: string;
  role: 'ADMIN' | 'OPERATOR';
}

export async function signStaffToken(payload: StaffSession): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);
}

export async function verifyStaffToken(
  token: string
): Promise<StaffSession | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return {
      id: String(payload.id),
      name: String(payload.name),
      phone: String(payload.phone),
      role: payload.role as 'ADMIN' | 'OPERATOR',
    };
  } catch {
    return null;
  }
}
