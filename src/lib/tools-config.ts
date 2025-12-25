import {
  Braces,
  Globe,
  Search,
  Fingerprint, // UUID ke liye solid icon
  UploadCloud, // Base64 (Upload/Convert) ke liye
  KeySquare,
  Palette,
  FolderCode, // JWT (Security/Key) ke liye
} from 'lucide-react';

export const TOOLS = [
  {
    name: 'JSON Suite',
    href: '/json-formatter',
    icon: Braces,
    description: 'Format JSON and generate TypeScript interfaces',
  },
  {
    name: 'API Tester',
    href: '/api-tester',
    icon: Globe,
    description: 'Test REST APIs like Postman',
  },
  {
    name: 'Regex Tester',
    href: '/regex-tester',
    icon: Search,
    description: 'Real-time regex pattern matcher',
  },
  {
    name: 'UUID Generator',
    href: '/uuid-gen',
    icon: Fingerprint,
    description: 'Generate unique identifiers',
  },
  {
    name: 'Base64 Converter',
    href: '/base64',
    icon: UploadCloud,
    description: 'Encode and decode Base64 strings',
  },
  {
    name: 'JWT Debugger',
    href: '/jwt',
    icon: KeySquare,
    description: 'Decode and verify JSON Web Tokens',
  },
  {
    name: 'CSS Converter',
    href: '/css-converter',
    icon: Palette,
    description: 'Convert PX/REM and HEX/RGBA/HSL',
  },
  {
    name: 'Snippet Manager',
    href: '/snippets',
    icon: FolderCode,
    description: 'Store and search frequently used code snippets',
  },
];
