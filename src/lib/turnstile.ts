export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

interface TurnstileVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

export async function verifyTurnstileToken(
  token: string,
  ip: string | null,
): Promise<{ success: boolean; errorCodes: string[] }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    throw new ConfigError('TURNSTILE_SECRET_KEY is not configured');
  }

  const body = new URLSearchParams({ secret, response: token });
  if (ip && ip !== 'unknown') {
    body.set('remoteip', ip);
  }

  const res = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    },
  );

  if (!res.ok) {
    return { success: false, errorCodes: [`http_${res.status}`] };
  }

  const data = (await res.json()) as TurnstileVerifyResponse;
  return {
    success: Boolean(data.success),
    errorCodes: data['error-codes'] ?? [],
  };
}
