/**
 * Local one-shot launcher for Telegram bot development.
 *
 * Usage: deno task dev:start [--restart] [--no-webhook]
 *
 * - Starts (or reuses) a Cloudflare quick tunnel and writes PUBLIC_URL to .env.local
 * - Starts the Supabase stack (restarts it when PUBLIC_URL changed or --restart)
 * - Calls set-webhook only when the tunnel address is new (unless --no-webhook)
 */

const ENV_PATH = 'supabase/functions/.env.local'
const TEMP_DIR = 'supabase/.temp'
const TUNNEL_LOG = `${TEMP_DIR}/dev-tunnel.log`
const TUNNEL_URL_FILE = `${TEMP_DIR}/dev-tunnel-url`
const WEBHOOK_URL_FILE = `${TEMP_DIR}/dev-webhook-url`
const TUNNEL_PATTERN = 'cloudflared tunnel --url'
const TUNNEL_URL_RE = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/i
const API_BASE = 'http://127.0.0.1:54321'

const args = new Set(Deno.args)
const restart = args.has('--restart')
const noWebhook = args.has('--no-webhook')

const log = (message: string) => console.log(`dev:start | ${message}`)

const run = async (
  cmd: string,
  cmdArgs: string[],
  options: { quiet?: boolean } = {},
): Promise<{ code: number; stdout: string; stderr: string }> => {
  const quiet = options.quiet === true
  const command = new Deno.Command(cmd, {
    args: cmdArgs,
    stdout: quiet ? 'piped' : 'inherit',
    stderr: quiet ? 'piped' : 'inherit',
  })
  const output = await command.output()
  return {
    code: output.code,
    stdout: quiet ? new TextDecoder().decode(output.stdout) : '',
    stderr: quiet ? new TextDecoder().decode(output.stderr) : '',
  }
}

const runDenoTask = async (task: string) => {
  const { code } = await run('deno', ['task', task])
  if (code !== 0) {
    throw new Error(`deno task ${task} failed with exit code ${code}`)
  }
}

const isTunnelRunning = async (): Promise<boolean> => {
  const { code } = await run('pgrep', ['-f', TUNNEL_PATTERN], { quiet: true })
  return code === 0
}

const stopTunnel = async () => {
  await run('sh', ['-c', `pkill -f '${TUNNEL_PATTERN}' || true`], { quiet: true })
  // Give the process a moment to exit before starting a new one
  await new Promise((resolve) => setTimeout(resolve, 500))
}

const readText = async (path: string): Promise<string | null> => {
  try {
    return await Deno.readTextFile(path)
  } catch {
    return null
  }
}

const readPublicUrlFromEnv = (content: string): string | null => {
  const match = content.match(/^PUBLIC_URL=(.*)$/m)
  if (!match) return null
  const value = match[1].trim()
  return value.length > 0 ? value.replace(/\/$/, '') : null
}

const upsertPublicUrl = (content: string, url: string): string => {
  const line = `PUBLIC_URL=${url}`
  if (/^PUBLIC_URL=/m.test(content)) {
    return content.replace(/^PUBLIC_URL=.*$/m, line)
  }
  const trimmed = content.replace(/\s*$/, '')
  return `${trimmed}\n${line}\n`
}

const extractTunnelUrl = (text: string): string | null => {
  const match = text.match(TUNNEL_URL_RE)
  return match ? match[0].replace(/\/$/, '') : null
}

const startTunnel = async (): Promise<string> => {
  await Deno.mkdir(TEMP_DIR, { recursive: true })
  await Deno.writeTextFile(TUNNEL_LOG, '')

  // Spawn via shell + file redirect so the tunnel outlives this script
  // (piped stdout/stderr would die when the parent exits).
  // Important: no ";" after "&" — that is a shell syntax error.
  const { code, stdout, stderr } = await run('sh', [
    '-c',
    `export PATH="$HOME/.local/bin:$PATH"; cloudflared tunnel --url ${API_BASE} >"${TUNNEL_LOG}" 2>&1 & echo $!`,
  ], { quiet: true })

  const pid = stdout.trim()
  if (code !== 0 || !/^\d+$/.test(pid)) {
    throw new Error(
      `Failed to start cloudflared in the background (code ${code}).\n${stdout}${stderr}`.trim(),
    )
  }
  log(`Started cloudflared pid ${pid}`)

  log('Waiting for Cloudflare quick tunnel URL…')
  const started = Date.now()
  while (Date.now() - started < 60_000) {
    const url = extractTunnelUrl((await readText(TUNNEL_LOG)) ?? '')
    if (url) {
      await Deno.writeTextFile(TUNNEL_URL_FILE, `${url}\n`)
      return url
    }

    const alive = await isTunnelRunning()
    if (!alive) {
      const logText = (await readText(TUNNEL_LOG)) ?? ''
      throw new Error(
        `cloudflared exited before publishing a tunnel URL.\n${logText}`.trim(),
      )
    }

    await new Promise((resolve) => setTimeout(resolve, 400))
  }

  await stopTunnel()
  throw new Error(
    `Timed out waiting for cloudflared URL. Check ${TUNNEL_LOG}. Is cloudflared installed?`,
  )
}

const resolveTunnelUrl = async (): Promise<{ url: string; isNew: boolean }> => {
  const envContent = await readText(ENV_PATH)
  if (envContent === null) {
    throw new Error(
      `Missing ${ENV_PATH}. Copy from .env.example and fill secrets first.`,
    )
  }
  const previousUrl = readPublicUrlFromEnv(envContent)

  if (restart) {
    log('--restart: recreating tunnel')
    await stopTunnel()
  }

  const running = await isTunnelRunning()

  if (running && !restart) {
    const saved = ((await readText(TUNNEL_URL_FILE)) ?? '').trim()
    const url = extractTunnelUrl(saved) ?? previousUrl
    if (!url) {
      throw new Error(
        'Tunnel is already running, but PUBLIC_URL is empty and no saved tunnel URL was found. ' +
          'Stop it with `deno task dev:tunnel:stop` and run `deno task dev:start` again.',
      )
    }
    log(`Reusing tunnel: ${url}`)
    return { url, isNew: previousUrl !== url }
  }

  const url = await startTunnel()
  log(`Tunnel ready: ${url}`)
  return { url, isNew: previousUrl !== url }
}

const writePublicUrl = async (url: string): Promise<boolean> => {
  const envContent = await readText(ENV_PATH)
  if (envContent === null) {
    throw new Error(`Missing ${ENV_PATH}`)
  }
  const previousUrl = readPublicUrlFromEnv(envContent)
  if (previousUrl === url) return false

  await Deno.writeTextFile(ENV_PATH, upsertPublicUrl(envContent, url))
  log(`Updated PUBLIC_URL in ${ENV_PATH}`)
  return true
}

const waitForApi = async (timeoutMs = 120_000) => {
  const started = Date.now()
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(API_BASE)
      if (response.status > 0) return
    } catch {
      // not ready yet
    }
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  throw new Error(`Timed out waiting for ${API_BASE}`)
}

const registerWebhook = async (url: string) => {
  log('Registering Telegram webhook…')
  const response = await fetch(`${API_BASE}/functions/v1/set-webhook`)
  const body = await response.text()
  if (!response.ok) {
    throw new Error(`set-webhook failed (${response.status}): ${body}`)
  }
  console.log(body)
  await Deno.writeTextFile(WEBHOOK_URL_FILE, `${url}\n`)
}

const main = async () => {
  const { url, isNew } = await resolveTunnelUrl()
  const publicUrlChanged = await writePublicUrl(url)
  const needStackRestart = restart || publicUrlChanged
  const lastWebhookUrl = ((await readText(WEBHOOK_URL_FILE)) ?? '').trim()
  const webhookPending = lastWebhookUrl !== url

  if (needStackRestart) {
    log(restart ? 'Restarting Supabase stack…' : 'PUBLIC_URL changed — restarting stack to reload env…')
    await runDenoTask('dev:stack:down')
  }

  log('Ensuring Supabase stack is up…')
  await runDenoTask('dev:up')
  await waitForApi()

  const shouldRegisterWebhook =
    !noWebhook && (isNew || publicUrlChanged || restart || webhookPending)
  if (shouldRegisterWebhook) {
    await registerWebhook(url)
  } else if (noWebhook) {
    log('Skipping webhook (--no-webhook)')
  } else {
    log('Tunnel address unchanged — webhook left as is')
  }

  log(`Ready. PUBLIC_URL=${url}`)
  log('Tunnel runs in the background. Stop everything with: deno task dev:down')
}

try {
  await main()
} catch (error) {
  console.error(`dev:start | ${error instanceof Error ? error.message : error}`)
  Deno.exit(1)
}
