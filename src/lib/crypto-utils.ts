import { v4 as uuidv4 } from 'uuid';
import CryptoJS from 'crypto-js';

export const generateUUID = () => uuidv4();

export const generateHash = (
  text: string,
  algorithm: 'MD5' | 'SHA256' | 'SHA512'
) => {
  if (!text) return '';
  switch (algorithm) {
    case 'MD5':
      return CryptoJS.MD5(text).toString();
    case 'SHA256':
      return CryptoJS.SHA256(text).toString();
    case 'SHA512':
      return CryptoJS.SHA512(text).toString();
    default:
      return '';
  }
};
