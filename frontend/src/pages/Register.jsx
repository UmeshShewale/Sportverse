import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { motion } from 'framer-motion'
import { authAPI } from '../services/api'
import paymentService from '../services/payment'
import { FaEye, FaEyeSlash, FaUser, FaLock, FaEnvelope, FaUsers, FaUserTie, FaCreditCard } from 'react-icons/fa'

const Register = () => {
  const [isPlayer, setIsPlayer] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isPasswordButtonDisabled, setIsPasswordButtonDisabled] = useState(false)
  const [isConfirmPasswordButtonDisabled, setIsConfirmPasswordButtonDisabled] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  // Player registration validation schema
  const playerValidationSchema = Yup.object({
    name: Yup.string()
      .required('Name is required')
      .min(2, 'Name must be at least 2 characters')
      .max(50, 'Name must be at most 50 characters')
      .matches(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces'),
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters')
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      ),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Passwords must match')
      .required('Confirm password is required'),
    sportRole: Yup.string()
      .required('Sport role is required')
      .oneOf(['Batsman', 'Bowler', 'Keeper', 'All Rounder'], 'Sport role must be Batsman, Bowler, Keeper, or All Rounder'),
    experience: Yup.string()
      .max(500, 'Experience description cannot exceed 500 characters'),
    achievements: Yup.string()
      .max(500, 'Achievements description cannot exceed 500 characters'),
  })

  // Team registration validation schema
  const teamValidationSchema = Yup.object({
    name: Yup.string()
      .required('Team name is required')
      .min(2, 'Team name must be at least 2 characters')
      .max(50, 'Team name must be at most 50 characters')
      .matches(/^[a-zA-Z\s]+$/, 'Team name can only contain letters and spaces'),
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters')
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
      ),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Passwords must match')
      .required('Confirm password is required'),
  })

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      sportRole: '',
      experience: '',
      achievements: '',
    },
    validationSchema: isPlayer ? playerValidationSchema : teamValidationSchema,
    onSubmit: async (values) => {
      setLoading(true)
      setError('')
      setSuccess('')

      try {
        const registrationData = {
          name: values.name.trim(),
          email: values.email.toLowerCase().trim(),
          password: values.password,
        }

        if (isPlayer) {
          registrationData.sportRole = values.sportRole
          registrationData.experience = values.experience
          registrationData.achievements = values.achievements
        }

        // Test backend connection first
        const backendConnected = await paymentService.testBackendConnection()
        if (!backendConnected) {
          setError('Cannot connect to payment server. Please check if the backend is running.')
          return
        }

        // Test Razorpay connection
        const razorpayConnected = await paymentService.testRazorpayConnection()
        if (!razorpayConnected) {
          setError('Cannot connect to Razorpay payment gateway. Please check your internet connection.')
          return
        }

        // Get registration amount
        const amount = paymentService.getRegistrationAmount(isPlayer)
        
        // Create payment order
        const orderResponse = await paymentService.createOrder(amount)
        
        if (orderResponse.status === 'SUCCESS') {
          // Initiate payment
          try {
            await paymentService.initiatePayment(orderResponse.data, registrationData, isPlayer)
          } catch (paymentError) {
            console.error('Payment initiation error:', paymentError)
            setError(`Payment initiation failed: ${paymentError.message}`)
          }
        } else {
          setError('Failed to create payment order: ' + (orderResponse.message || 'Unknown error'))
        }
      } catch (error) {
        console.error('Payment/Registration error:', error)
        setError(
          error.message || 
          'Payment failed. Please try again.'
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
              Join the Auction
            </motion.p>
          </div>

          {/* Toggle Switch */}
          <div className="flex items-center justify-center mb-6">
            <div className="flex bg-darkBlue-700 rounded-lg p-1">
              <button
                onClick={() => {
                  setIsPlayer(true)
                  formik.resetForm()
                  setError('')
                  setSuccess('')
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center ${
                  isPlayer
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                <FaUserTie className="mr-1" />
                Player
              </button>
              <button
                onClick={() => {
                  setIsPlayer(false)
                  formik.resetForm()
                  setError('')
                  setSuccess('')
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center ${
                  !isPlayer
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                <FaUsers className="mr-1" />
                Team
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
              <p className="text-green-400 text-sm">{success}</p>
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

          {/* Registration Form */}
          <form onSubmit={formik.handleSubmit} className="space-y-6">
            {/* Name Field */}
            <div>
              <label className="block text-purple-300 text-sm font-medium mb-2">
                {isPlayer ? 'Full Name' : 'Team Name'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaUser className="text-purple-400" />
                </div>
                <input
                  type="text"
                  name="name"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.name}
                  className={`w-full pl-10 pr-4 py-3 bg-darkBlue-700 border rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                    formik.touched.name && formik.errors.name
                      ? 'border-rose-500'
                      : 'border-purple-600/30'
                  }`}
                  placeholder={isPlayer ? 'Enter your full name' : 'Enter team name'}
                />
              </div>
              {formik.touched.name && formik.errors.name && (
                <p className="text-rose-400 text-xs mt-1">
                  {formik.errors.name}
                </p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-purple-300 text-sm font-medium mb-2">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaEnvelope className="text-purple-400" />
                </div>
                <input
                  type="email"
                  name="email"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.email}
                  className={`w-full pl-10 pr-4 py-3 bg-darkBlue-700 border rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                    formik.touched.email && formik.errors.email
                      ? 'border-rose-500'
                      : 'border-purple-600/30'
                  }`}
                  placeholder="Enter your email"
                />
              </div>
              {formik.touched.email && formik.errors.email && (
                <p className="text-rose-400 text-xs mt-1">
                  {formik.errors.email}
                </p>
              )}
            </div>

            {/* Sport Role Field (Player Only) */}
            {isPlayer && (
              <div>
                <label className="block text-purple-300 text-sm font-medium mb-2">
                  Sport Role
                </label>
                <select
                  name="sportRole"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.sportRole}
                  className={`w-full px-4 py-3 bg-darkBlue-700 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                    formik.touched.sportRole && formik.errors.sportRole
                      ? 'border-rose-500'
                      : 'border-purple-600/30'
                  }`}
                >
                  <option value="">Select your sport role</option>
                  <option value="Batsman">Batsman</option>
                  <option value="Bowler">Bowler</option>
                  <option value="Keeper">Keeper</option>
                  <option value="All Rounder">All Rounder</option>
                </select>
                {formik.touched.sportRole && formik.errors.sportRole && (
                  <p className="text-rose-400 text-xs mt-1">
                    {formik.errors.sportRole}
                  </p>
                )}
              </div>
            )}

            {/* Experience Field (Player Only) */}
            {isPlayer && (
              <div>
                <label className="block text-purple-300 text-sm font-medium mb-2">
                  Experience
                </label>
                <textarea
                  name="experience"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.experience}
                  rows={3}
                  maxLength={500}
                  className={`w-full px-4 py-3 bg-darkBlue-700 border rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none ${
                    formik.touched.experience && formik.errors.experience
                      ? 'border-rose-500'
                      : 'border-purple-600/30'
                  }`}
                  placeholder="Describe your playing experience (optional, max 500 characters)"
                />
                <div className="flex justify-between items-center mt-1">
                  {formik.touched.experience && formik.errors.experience && (
                    <p className="text-rose-400 text-xs">
                      {formik.errors.experience}
                    </p>
                  )}
                  <p className="text-purple-400 text-xs ml-auto">
                    {formik.values.experience.length}/500
                  </p>
                </div>
              </div>
            )}

            {/* Achievements Field (Player Only) */}
            {isPlayer && (
              <div>
                <label className="block text-purple-300 text-sm font-medium mb-2">
                  Achievements
                </label>
                <textarea
                  name="achievements"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.achievements}
                  rows={3}
                  maxLength={500}
                  className={`w-full px-4 py-3 bg-darkBlue-700 border rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none ${
                    formik.touched.achievements && formik.errors.achievements
                      ? 'border-rose-500'
                      : 'border-purple-600/30'
                  }`}
                  placeholder="Describe your achievements and awards (optional, max 500 characters)"
                />
                <div className="flex justify-between items-center mt-1">
                  {formik.touched.achievements && formik.errors.achievements && (
                    <p className="text-rose-400 text-xs">
                      {formik.errors.achievements}
                    </p>
                  )}
                  <p className="text-purple-400 text-xs ml-auto">
                    {formik.values.achievements.length}/500
                  </p>
                </div>
              </div>
            )}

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

            {/* Confirm Password Field */}
            <div>
              <label className="block text-purple-300 text-sm font-medium mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaLock className="text-purple-400" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.confirmPassword}
                  className={`w-full pl-10 pr-12 py-3 bg-darkBlue-700 border rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                    formik.touched.confirmPassword && formik.errors.confirmPassword
                      ? 'border-rose-500'
                      : 'border-purple-600/30'
                  }`}
                  placeholder="Confirm password"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      e.preventDefault()
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={isConfirmPasswordButtonDisabled}
                  onClick={() => {
                    if (!isConfirmPasswordButtonDisabled) {
                      setIsConfirmPasswordButtonDisabled(true)
                      setShowConfirmPassword(!showConfirmPassword)
                      setTimeout(() => setIsConfirmPasswordButtonDisabled(false), 200)
                    }
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-purple-400 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 rounded disabled:opacity-50 disabled:cursor-not-allowed btn-touch"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                </button>
              </div>
              {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                <p className="text-rose-400 text-xs mt-1">
                  {formik.errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Payment Information */}
            <div className="bg-purple-600/20 p-4 rounded-lg border border-purple-500/30 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FaCreditCard className="text-purple-400 mr-2" />
                  <span className="text-purple-300 text-sm">Registration Fee:</span>
                </div>
                <span className="text-white font-semibold">
                  ₹{isPlayer ? '10,000' : '1,00,000'}
                </span>
              </div>
              <p className="text-purple-400 text-xs mt-1">
                Payment will be processed securely via Razorpay
              </p>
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
                  Processing Payment...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <FaCreditCard className="mr-2" />
                  Pay ₹{isPlayer ? '10,000' : '1,00,000'} & Register as {isPlayer ? 'Player' : 'Team'}
                </div>
              )}
            </motion.button>
          </form>

          {/* Login Link */}
          <div className="text-center mt-6">
            <p className="text-purple-300 text-sm">
              Already have an account?{' '}
              <motion.button
                onClick={() => navigate('/login')}
                whileHover={{ scale: 1.05 }}
                className="text-purple-400 hover:text-white font-medium transition-colors"
              >
                Login here
              </motion.button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Register