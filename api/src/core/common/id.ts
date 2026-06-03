import { customAlphabet } from 'nanoid';

const alphabet =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

const nanoid = customAlphabet(alphabet, 11);

export type ID = string;

export const generateId = (): ID => nanoid();
