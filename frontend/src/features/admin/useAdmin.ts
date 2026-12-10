import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminLoginRequest, adminLogoutRequest, fetchCurrentAdmin } from '../../api/admin'

const adminKey = ['admin', 'me']

export const useAdmin = () => {
  const queryClient = useQueryClient()
  const meQuery = useQuery({
    queryKey: adminKey,
    queryFn: fetchCurrentAdmin,
    retry: false,
  })

  const login = useMutation({
    mutationFn: adminLoginRequest,
    onSuccess: (admin) => {
      queryClient.setQueryData(adminKey, admin)
    },
  })

  const logout = useMutation({
    mutationFn: adminLogoutRequest,
    onSuccess: () => {
      queryClient.setQueryData(adminKey, null)
    },
  })

  return {
    admin: meQuery.data ?? null,
    isLoading: meQuery.isPending,
    isError: meQuery.isError,
    login,
    logout,
  }
}
