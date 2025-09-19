import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../services/api'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      // Actions
      login: async (credentials) => {
        set({ isLoading: true, error: null })
        try {
          const response = await api.post('/auth/login', credentials)
          const { user, token } = response.data.data
          
          set({ 
            user, 
            token, 
            isLoading: false, 
            error: null 
          })
          
          // Set token in API headers
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          return { success: true, user }
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Login failed'
          set({ 
            user: null, 
            token: null, 
            isLoading: false, 
            error: errorMessage 
          })
          return { success: false, error: errorMessage }
        }
      },

      signup: async (userData) => {
        set({ isLoading: true, error: null })
        try {
          const response = await api.post('/auth/signup', userData)
          const { user, token } = response.data.data
          
          set({ 
            user, 
            token, 
            isLoading: false, 
            error: null 
          })
          
          // Set token in API headers
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          return { success: true, user }
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Signup failed'
          set({ 
            user: null, 
            token: null, 
            isLoading: false, 
            error: errorMessage 
          })
          return { success: false, error: errorMessage }
        }
      },

      logout: () => {
        set({ 
          user: null, 
          token: null, 
          error: null 
        })
        
        // Remove token from API headers
        delete api.defaults.headers.common['Authorization']
      },

      checkAuth: async () => {
        const { token } = get()
        if (!token) return

        try {
          // Set token in headers
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
          
          // Verify token by fetching profile
          const response = await api.get('/auth/profile')
          set({ user: response.data.data.user })
        } catch (error) {
          // Token is invalid, clear auth state
          get().logout()
        }
      },

      updateProfile: async (profileData) => {
        set({ isLoading: true, error: null })
        try {
          const response = await api.put('/auth/profile', profileData)
          const updatedUser = response.data.data.user
          
          set({ 
            user: updatedUser, 
            isLoading: false, 
            error: null 
          })
          
          return { success: true, user: updatedUser }
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Profile update failed'
          set({ 
            isLoading: false, 
            error: errorMessage 
          })
          return { success: false, error: errorMessage }
        }
      },

      forgotPassword: async (email) => {
        set({ isLoading: true, error: null })
        try {
          await api.post('/auth/forgot-password', { email })
          set({ isLoading: false, error: null })
          return { success: true }
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Password reset request failed'
          set({ isLoading: false, error: errorMessage })
          return { success: false, error: errorMessage }
        }
      },

      resetPassword: async (token, newPassword) => {
        set({ isLoading: true, error: null })
        try {
          await api.post('/auth/reset-password', { token, newPassword })
          set({ isLoading: false, error: null })
          return { success: true }
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Password reset failed'
          set({ isLoading: false, error: errorMessage })
          return { success: false, error: errorMessage }
        }
      },

      getPasswordFeedback: async (password) => {
        try {
          const response = await api.post('/auth/password-feedback', { password })
          return { success: true, feedback: response.data.data.feedback }
        } catch (error) {
          return { success: false, feedback: 'Unable to analyze password strength' }
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token 
      }),
    }
  )
)

export  {useAuthStore}
