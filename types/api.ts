export interface ApiError {
  code: string
  message: string
  details?: string[]
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: ApiError
  timestamp: string
}

export interface PaginationMeta {
  page: number
  limit: number
  totalItems: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: PaginationMeta
  message?: string
  error?: ApiError
  timestamp: string
}
