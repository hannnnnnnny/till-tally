import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;
const KEY_ID_PATTERN = /^[A-Za-z0-9_-]{1,16}$/;

export type EncryptionKeys = ReadonlyMap<string, Buffer>;

export type SecretBox = {
  seal(plaintext: string): string;
  open(sealed: string): string;
  needsRotation(sealed: string): boolean;
};

// DATA_ENCRYPTION_KEYS="v1:<base64 32 bytes>,v2:<base64 32 bytes>"; keep old keys until every
// value sealed with them has been re-sealed.
export function parseEncryptionKeys(value: string | undefined): EncryptionKeys {
  const entries = (value ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (entries.length === 0) throw new Error('DATA_ENCRYPTION_KEYS is required');

  return new Map(
    entries.map((entry) => {
      const [id, encoded] = entry.split(':');
      const key = Buffer.from(encoded ?? '', 'base64');
      if (!id || !KEY_ID_PATTERN.test(id) || key.length !== 32) {
        throw new Error('Each DATA_ENCRYPTION_KEYS entry must be "<id>:<base64 of 32 bytes>"');
      }
      return [id, key] as const;
    }),
  );
}

function decryptionError(): Error {
  return new Error('Secret could not be decrypted');
}

export function createSecretBox(keys: EncryptionKeys, currentKeyId: string): SecretBox {
  const currentKey = keys.get(currentKeyId);
  if (!currentKey) throw new Error(`DATA_ENCRYPTION_KEY_ID "${currentKeyId}" has no matching key`);

  return {
    seal(plaintext) {
      const iv = randomBytes(IV_BYTES);
      const cipher = createCipheriv(ALGORITHM, currentKey, iv);
      const body = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
      const parts = [iv, cipher.getAuthTag(), body].map((part) => part.toString('base64url'));
      return [currentKeyId, ...parts].join('.');
    },
    open(sealed) {
      const [keyId, iv, tag, body, ...rest] = sealed.split('.');
      if (!keyId || !iv || !tag || body === undefined || rest.length > 0) throw decryptionError();
      const key = keys.get(keyId);
      if (!key) throw new Error(`Secret was sealed with unknown key "${keyId}"`);

      try {
        const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(iv, 'base64url'));
        decipher.setAuthTag(Buffer.from(tag, 'base64url'));
        const plain = Buffer.concat([
          decipher.update(Buffer.from(body, 'base64url')),
          decipher.final(),
        ]);
        return plain.toString('utf8');
      } catch {
        // GCM authentication failure: the value was altered or sealed with a different key.
        throw decryptionError();
      }
    },
    needsRotation(sealed) {
      return !sealed.startsWith(`${currentKeyId}.`);
    },
  };
}

let sharedBox: SecretBox | undefined;

export function getSecretBox(): SecretBox {
  sharedBox ??= createSecretBox(
    parseEncryptionKeys(process.env.DATA_ENCRYPTION_KEYS),
    process.env.DATA_ENCRYPTION_KEY_ID ?? 'v1',
  );
  return sharedBox;
}
