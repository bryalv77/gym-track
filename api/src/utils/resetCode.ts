export const RESET_CODE_TTL_MS = 15 * 60_000;

const FROM = { email: 'no-reply@fitlance.devalv.com', name: 'Fitlance' };

const TEXT: Record<string, [subject: string, body: string]> = {
  en: ['Your Fitlance password code', 'Your code to reset your password is {code}. It expires in 15 minutes. If you did not ask for it, ignore this email.'],
  es: ['Tu código de contraseña de Fitlance', 'Tu código para restablecer la contraseña es {code}. Caduca en 15 minutos. Si no lo has pedido, ignora este correo.'],
  pt: ['Seu código de senha da Fitlance', 'Seu código para redefinir a senha é {code}. Ele expira em 15 minutos. Se você não pediu, ignore este e-mail.'],
  de: ['Dein Fitlance-Passwortcode', 'Dein Code zum Zurücksetzen des Passworts lautet {code}. Er läuft in 15 Minuten ab. Wenn du ihn nicht angefordert hast, ignoriere diese E-Mail.'],
  fr: ['Ton code de mot de passe Fitlance', 'Ton code pour réinitialiser ton mot de passe est {code}. Il expire dans 15 minutes. Si tu ne l’as pas demandé, ignore cet e-mail.'],
};

/** Six random digits. */
export function newResetCode(): string {
  return String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
}

export function resetEmail(to: string, code: string, lang: string) {
  const [subject, body] = Object.hasOwn(TEXT, lang) ? TEXT[lang] : TEXT.en;
  return { from: FROM, to, subject, text: body.replace('{code}', code) };
}
