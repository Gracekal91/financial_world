export interface AuthenticatedUser {
    sub: string;
    iat: number;
    exp: number;
}