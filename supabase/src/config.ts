const rawConfig = {
  telegramToken: Deno.env.get('TELEGRAM_TOKEN'),
  webhookSecret: Deno.env.get('WEBHOOK_SECRET'),
  weatherApiKey: Deno.env.get('WEATHER_API_KEY'),
  theOneApiToken: Deno.env.get('THE_ONE_API_TOKEN'),
  // Публичный адрес проекта, например https://<project-ref>.supabase.co
  // По умолчанию — SUPABASE_URL (Supabase задаёт его автоматически)
  publicUrl: Deno.env.get('PUBLIC_URL') ?? Deno.env.get('SUPABASE_URL'),
}

// telegramToken -> TELEGRAM_TOKEN: в ошибке показываем имя переменной окружения
const toEnvName = (key: string) => key.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase()

const missing = Object.entries(rawConfig)
  .filter(([, value]) => !value?.trim())
  .map(([key]) => toEnvName(key))

if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
}

export const config = rawConfig as { [Key in keyof typeof rawConfig]: string }
