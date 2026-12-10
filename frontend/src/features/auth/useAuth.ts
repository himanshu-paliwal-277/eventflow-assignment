import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchCurrentOrganization,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../../api/auth'

const authKey = ['auth', 'me']

export const useAuth = () => {
  const queryClient = useQueryClient()
  const meQuery = useQuery({
    queryKey: authKey,
    queryFn: fetchCurrentOrganization,
    retry: false,
  })

  const login = useMutation({
    mutationFn: loginRequest,
    onSuccess: (organization) => {
      queryClient.setQueryData(authKey, organization)
    },
  })

  const register = useMutation({
    mutationFn: registerRequest,
    onSuccess: (organization) => {
      queryClient.setQueryData(authKey, organization)
    },
  })

  const logout = useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      queryClient.setQueryData(authKey, null)
    },
  })

  return {
    organization: meQuery.data ?? null,
    isLoading: meQuery.isPending,
    isError: meQuery.isError,
    login,
    register,
    logout,
  }
}
