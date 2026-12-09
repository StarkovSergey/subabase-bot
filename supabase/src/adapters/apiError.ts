export type ApiError<Code extends string = string> = Error & {
  code: Code
  status?: number
  responseData?: unknown
  cause?: unknown
}

type ApiErrorDetails = {
  status?: number
  responseData?: unknown
  cause?: unknown
}

export const createApiError = <Code extends string, Details extends object = ApiErrorDetails>(
  code: Code,
  details?: Details,
): ApiError<Code> & Details => Object.assign(new Error(code), { code }, details)

export const isApiError = <Code extends string, Details extends object = ApiErrorDetails>(
  error: unknown,
  code: Code,
): error is ApiError<Code> & Details => error instanceof Error && 'code' in error && error.code === code
