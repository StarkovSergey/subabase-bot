import { adminHistoryClient, type Dialog } from '../adapters/adminHistoryClient.ts'

export const getAdminDialogsUseCase = {
  execute(): Promise<Dialog[]> {
    return adminHistoryClient.listDialogs()
  },
}
