import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    createCipheriv,
    createDecipheriv,
    randomBytes,
} from 'node:crypto';

@Injectable()
export class EncryptionService {
    private readonly algorithm = 'aes-256-gcm';
    private readonly key: Buffer;

    constructor(config: ConfigService) {
        this.key = Buffer.from(
            config.getOrThrow<string>('security.encryption.key'),
            'hex',
        );

        if (this.key.length !== 32) {
            throw new Error('Invalid encryption key length');
        }
    }

    encrypt(plaintext: string): string {
        const iv = randomBytes(12);

        const cipher = createCipheriv(
            this.algorithm,
            this.key,
            iv,
        );

        const ciphertext = Buffer.concat([
            cipher.update(plaintext, 'utf8'),
            cipher.final(),
        ]);

        const authTag = cipher.getAuthTag();

        return [
            'v1',
            iv.toString('hex'),
            authTag.toString('hex'),
            ciphertext.toString('hex'),
        ].join(':');
    }

    decrypt(encrypted: string): string {
        const parts = encrypted.split(':');

        if (parts.length !== 4) {
            throw new Error('Invalid encrypted data format');
        }

        const [version, ivHex, tagHex, ciphertextHex] = parts;

        if (
            version !== 'v1' ||
            !ivHex ||
            !tagHex ||
            ciphertextHex === undefined ||
            !/^[a-f0-9]{24}$/i.test(ivHex) ||
            !/^[a-f0-9]{32}$/i.test(tagHex) ||
            !/^(?:[a-f0-9]{2})*$/i.test(ciphertextHex)
        ) {
            throw new Error('Invalid encrypted data format');
        }

        const decipher = createDecipheriv(
            this.algorithm,
            this.key,
            Buffer.from(ivHex, 'hex'),
        );

        decipher.setAuthTag(Buffer.from(tagHex, 'hex'));

        const plaintext = Buffer.concat([
            decipher.update(Buffer.from(ciphertextHex, 'hex')),
            decipher.final(),
        ]);

        return plaintext.toString('utf8');
    }
}