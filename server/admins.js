/* Кому открыта панель. Хранятся отпечатки (SHA-256) почты и имени в Telegram, а не сами значения:
   node -e "console.log(require('crypto').createHash('sha256').update('значение строчными').digest('hex'))" */
import { sha } from './http.js';

const EMAILS = ['da84f2e2fc2143fb300c52f541575f8a022e13db8e6f9244128ad9b013d72578'];
const TELEGRAM = ['0488b1cf0b7d3387076bbeb885f71c273083066ef889ce89e43c4b2392489986'];

export const isAdmin = (provider, user) => (provider === 'google'
  ? user.emailVerified === true && EMAILS.includes(sha(user.username.toLowerCase()))
  : !!user.username && TELEGRAM.includes(sha(user.username.replace(/^@/, '').toLowerCase())));
