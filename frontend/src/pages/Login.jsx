import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import { FaEye, FaEyeSlash, FaUser, FaLock, FaCheckCircle } from 'react-icons/fa'
import { jwtDecode } from 'jwt-decode'

const Login = () => {
  const [isAdmin, setIsAdmin] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isPasswordButtonDisabled, setIsPasswordButtonDisabled] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()
  const { login } = useAuth()
  const [searchParams] = useSearchParams()

  // Check for successful registration
  useEffect(() => {
    const registered = searchParams.get('registered')
    if (registered === 'true') {
      setSuccess('Registration successful! You can now login with your credentials.')
    }
  }, [searchParams])

  // Admin login validation schema
  const adminValidationSchema = Yup.object({
    username: Yup.string()
      .required('Username is required')
      .min(3, 'Username must be at least 3 characters'),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters'),
  })

  // User login validation schema
  const userValidationSchema = Yup.object({
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .required('Password is required')
      .min(6, 'Password must be at least 6 characters'),
  })

  const formik = useFormik({
    initialValues: {
      username: '',
      email: '',
      password: '',
    },
    validationSchema: isAdmin ? adminValidationSchema : userValidationSchema,
    onSubmit: async (values) => {
      setLoading(true)
      setError('')

      try {
        let response
        if (isAdmin) {
          response = await authAPI.adminLogin({
            username: values.username,
            password: values.password,
          })
        } else {
          response = await authAPI.login({
            email: values.email,
            password: values.password,
          })
        }

        if (response.status === 'SUCCESS') {
          login(response.token)
          
          // Use jwt-decode to properly decode the token
          try {
            const decoded = jwtDecode(response.token)
            const role = decoded.role

            // Navigate based on role
            switch (role) {
              case 'Admin':
                navigate('/admin/dashboard')
                break
              case 'Player':
                navigate('/player/dashboard')
                break
              case 'Team':
                navigate('/team/profile')
                break
              default:
                console.error('Unknown role:', role)
                setError('Invalid user role')
            }
          } catch (decodeError) {
            console.error('Error decoding token:', decodeError)
            setError('Invalid token format')
          }
        } else {
          setError(response.message || 'Login failed')
        }
      } catch (error) {
        console.error('Login error:', error)
        setError(
          error.response?.data?.message || 
          'Login failed. Please check your credentials.'
        )
      } finally {
        setLoading(false)
      }
    },
  })

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-darkBlue-800 rounded-2xl shadow-2xl p-8 border border-purple-600/20">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="mb-6"
            >
              <h1 className="text-5xl font-bebas text-white mb-2">
                <motion.span
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-white"
                >
                  Sport
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-electricBlue animate-pulse"
                >
                  Verse
                </motion.span>
              </h1>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100px" }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="h-1 bg-gradient-to-r from-purple-400 to-electricBlue mx-auto rounded-full"
              />
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-purple-300 text-lg"
            >
              {isAdmin ? 'Admin Login' : 'Player/Team Login'}
            </motion.p>
          </div>

          {/* Toggle Switch */}
          <div className="flex items-center justify-center mb-6">
            <div className="flex bg-darkBlue-700 rounded-lg p-1">
              <button
                onClick={() => {
                  setIsAdmin(false)
                  formik.resetForm()
                  setError('')
                  setSuccess('')
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  !isAdmin
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                User
              </button>
              <button
                onClick={() => {
                  setIsAdmin(true)
                  formik.resetForm()
                  setError('')
                  setSuccess('')
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  isAdmin
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                Admin
              </button>
            </div>
          </div>

          {/* Success Message */}
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-500/20 border border-green-500/50 rounded-lg p-3 mb-4"
            >
              <div className="flex items-center">
                <FaCheckCircle className="text-green-400 mr-2" />
                <p className="text-green-400 text-sm">{success}</p>
              </div>
            </motion.div>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-rose-500/20 border border-rose-500/50 rounded-lg p-3 mb-4"
            >
              <p className="text-rose-400 text-sm">{error}</p>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={formik.handleSubmit} className="space-y-6">
            {/* Username/Email Field */}
            <div>
              <label className="block text-purple-300 text-sm font-medium mb-2">
                {isAdmin ? 'Username' : 'Email'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaUser className="text-purple-400" />
                </div>
                <input
                  type={isAdmin ? 'text' : 'email'}
                  name={isAdmin ? 'username' : 'email'}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values[isAdmin ? 'username' : 'email']}
                  className={`w-full pl-10 pr-4 py-3 bg-darkBlue-700 border rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                    formik.touched[isAdmin ? 'username' : 'email'] &&
                    formik.errors[isAdmin ? 'username' : 'email']
                      ? 'border-rose-500'
                      : 'border-purple-600/30'
                  }`}
                  placeholder={isAdmin ? 'Enter username' : 'Enter email'}
                />
              </div>
              {formik.touched[isAdmin ? 'username' : 'email'] &&
                formik.errors[isAdmin ? 'username' : 'email'] && (
                  <p className="text-rose-400 text-xs mt-1">
                    {formik.errors[isAdmin ? 'username' : 'email']}
                  </p>
                )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-purple-300 text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaLock className="text-purple-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.password}
                  className={`w-full pl-10 pr-12 py-3 bg-darkBlue-700 border rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                    formik.touched.password && formik.errors.password
                      ? 'border-rose-500'
                      : 'border-purple-600/30'
                  }`}
                  placeholder="Enter password"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      e.preventDefault()
                      setShowPassword(!showPassword)
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={isPasswordButtonDisabled}
                  onClick={() => {
                    if (!isPasswordButtonDisabled) {
                      setIsPasswordButtonDisabled(true)
                      setShowPassword(!showPassword)
                      setTimeout(() => setIsPasswordButtonDisabled(false), 200)
                    }
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-purple-400 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 rounded disabled:opacity-50 disabled:cursor-not-allowed btn-touch"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                </button>
              </div>
              {formik.touched.password && formik.errors.password && (
                <p className="text-rose-400 text-xs mt-1">
                  {formik.errors.password}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full bg-gradient-to-r from-purple-600 to-electricBlue hover:from-purple-700 hover:to-electricBlue/80 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Logging in...
                </div>
              ) : (
                'Login'
              )}
            </motion.button>
          </form>

          {/* Register Link */}
          <div className="text-center mt-6">
            <p className="text-purple-300 text-sm">
              Don't have an account?{' '}
              <motion.button
                onClick={() => navigate('/register')}
                whileHover={{ scale: 1.05 }}
                className="text-purple-400 hover:text-white font-medium transition-colors"
              >
                Register here
              </motion.button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Login