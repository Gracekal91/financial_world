import { registerAs } from '@nestjs/config';

export default registerAs('security', () => ({
    throttle: {
        ttl: Number(process.env.THROTTLE_TTL ?? 60000),
        limit: Number(process.env.THROTTLE_LIMIT ?? 100),
    },
}));