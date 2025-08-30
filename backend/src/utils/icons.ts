import logSymbols from 'log-symbols'
import chalk from 'chalk'

// Icon mapping using log-symbols and custom ASCII
export const Icons = {
  // Status icons
  SUCCESS: logSymbols.success,
  ERROR: logSymbols.error,
  WARNING: logSymbols.warning,
  INFO: logSymbols.info,
  
  // Custom ASCII icons for API responses
  API: '[API]',
  GALLERY: '[GALLERY]',
  DISCOVERY: '[SEARCH]', 
  MEDIA: '[MEDIA]',
  COLLECTION: '[FOLDER]',
  USER: '[USER]',
  CACHE: '[CACHE]',
  DATABASE: '[DB]',
  
  // Action icons
  DOWNLOAD: '[DOWN]',
  UPLOAD: '[UP]',
  DELETE: '[DEL]',
  UPDATE: '[UPD]',
  CREATE: '[NEW]',
  
  // Status indicators
  ONLINE: '[ON]',
  OFFLINE: '[OFF]',
  LOADING: '[...]',
  DONE: '[OK]',
  FAILED: '[ERR]',
  
  // Content types
  IMAGE: '[IMG]',
  VIDEO: '[VID]',
  AUDIO: '[AUD]',
  DOCUMENT: '[DOC]',
  
  // Special markers
  PREMIUM: '[PRO]',
  FREE: '[FREE]',
  NEW: '[NEW]',
  HOT: '[HOT]',
  TRENDING: '[TREND]'
}

// Colored icon helpers
export const ColorIcons = {
  success: (text: string) => `${chalk.green(Icons.SUCCESS)} ${text}`,
  error: (text: string) => `${chalk.red(Icons.ERROR)} ${text}`,
  warning: (text: string) => `${chalk.yellow(Icons.WARNING)} ${text}`,
  info: (text: string) => `${chalk.blue(Icons.INFO)} ${text}`,
  
  api: (text: string) => `${chalk.cyan(Icons.API)} ${text}`,
  gallery: (text: string) => `${chalk.magenta(Icons.GALLERY)} ${text}`,
  discovery: (text: string) => `${chalk.green(Icons.DISCOVERY)} ${text}`,
  media: (text: string) => `${chalk.blue(Icons.MEDIA)} ${text}`,
  collection: (text: string) => `${chalk.yellow(Icons.COLLECTION)} ${text}`,
  
  premium: (text: string) => `${chalk.yellow(Icons.PREMIUM)} ${text}`,
  trending: (text: string) => `${chalk.red(Icons.TRENDING)} ${text}`,
  hot: (text: string) => `${chalk.red(Icons.HOT)} ${text}`
}

// Simple text-based icons for API responses (no colors in JSON)
export const TextIcons = {
  success: Icons.SUCCESS,
  error: Icons.ERROR,
  warning: Icons.WARNING,
  info: Icons.INFO,
  api: Icons.API,
  gallery: Icons.GALLERY,
  discovery: Icons.DISCOVERY,
  media: Icons.MEDIA,
  collection: Icons.COLLECTION,
  premium: Icons.PREMIUM,
  trending: Icons.TRENDING,
  hot: Icons.HOT
}