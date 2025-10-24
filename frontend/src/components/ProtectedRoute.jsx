import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { motion } from 'framer-motion'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, user } = useAuth()

  if (!token || !user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {children}
    </motion.div>
  )
}

export default ProtectedRoute