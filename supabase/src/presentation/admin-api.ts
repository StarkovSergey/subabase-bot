import { createApiError, isApiError } from '../adapters/apiError.ts'
import { getAdminDialogsUseCase } from '../application/getAdminDialogsUseCase.ts'
import { getAdminMessagesUseCase } from '../application/getAdminMessagesUseCase.ts'
import { adminPresenter } from './presenters/adminPresenter.ts'

const ERRORS = {
  INVALID_PAGE: { status: 400, message: 'Параметр page должен быть целым числом от 1' },
  INVALID_CHAT_ID: { status: 400, message: 'Параметр chatId должен быть целым числом' },
  CHAT_NOT_FOUND: { status: 404, message: 'В журнале нет сообщений этого чата' },
  METHOD_NOT_ALLOWED: { status: 405, message: 'Разрешён только метод GET' },
  INTERNAL_ERROR: { status: 500, message: 'Не удалось получить данные' },
} as const

type ErrorCode = keyof typeof ERRORS

const errorResponse = (code: ErrorCode): Response => {
  const { status, message } = ERRORS[code]
  const headers: HeadersInit = code === 'METHOD_NOT_ALLOWED' ? { Allow: 'GET, OPTIONS' } : {}

  return Response.json({ error: { code, message } }, { status, headers })
}

const parseInteger = (value: string, code: ErrorCode): number => {
  const number = Number(value)

  if (!/^-?\d+$/.test(value) || !Number.isSafeInteger(number)) {
    throw createApiError(code)
  }

  return number
}

const parsePage = (value: string | null): number => {
  const page = value === null ? 1 : parseInteger(value, 'INVALID_PAGE')

  if (page < 1) {
    throw createApiError('INVALID_PAGE')
  }

  return page
}

// Preflight OPTIONS сюда не доходит: его обрабатывает withSupabase
const handleGet = async (req: Request, getBody: (query: URLSearchParams) => Promise<unknown>) => {
  if (req.method !== 'GET') {
    return errorResponse('METHOD_NOT_ALLOWED')
  }

  try {
    return Response.json(await getBody(new URL(req.url).searchParams))
  } catch (error) {
    const code = (Object.keys(ERRORS) as ErrorCode[]).find((key) => isApiError(error, key))

    if (code) {
      return errorResponse(code)
    }

    console.error('Admin API request failed', error)
    return errorResponse('INTERNAL_ERROR')
  }
}

export const adminApi = {
  dialogs: (req: Request): Promise<Response> =>
    handleGet(req, async () => adminPresenter.dialogs(await getAdminDialogsUseCase.execute())),

  messages: (req: Request): Promise<Response> =>
    handleGet(req, async (query) => {
      const rawChatId = query.get('chatId')
      const chatId = rawChatId === null ? undefined : parseInteger(rawChatId, 'INVALID_CHAT_ID')
      const page = parsePage(query.get('page'))

      return adminPresenter.messages(await getAdminMessagesUseCase.execute({ chatId, page }))
    }),
}
