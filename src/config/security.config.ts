import { registerAs } from '@nestjs/config';

export default registerAs('security', () => ({
    throttle: {
        ttl: Number(process.env.THROTTLE_TTL ?? 60000),
        limit: Number(process.env.THROTTLE_LIMIT ?? 100),
    },

    jwt: {
        secret: process.env.JWT_SECRET,
        accessTtl: Number(process.env.JWT_ACCESS_TTL ?? 900),
        issuer: process.env.JWT_ISSUER,
        audience: process.env.JWT_AUDIENCE,
    },

    encryption: {
        key: process.env.ENCRYPTION_KEY,
    },
}));