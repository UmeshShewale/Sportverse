import NavbarTeam from '../../components/NavbarTeam'
import { motion } from 'framer-motion'

export default function TeamDashboard() {
  return (
    <>
      <NavbarTeam />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 py-8"
      >
        <div className="bg-darkBlue-700 bg-opacity-50 rounded-xl p-6 shadow-lg border border-purple-500 border-opacity-30">
          <motion.h1 
            className="text-4xl font-bebas text-white mb-6 text-center"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Team Dashboard
          </motion.h1>
          <motion.p 
            className="text-xl text-purple-200 text-center"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Welcome to SportVerse Team Portal
          </motion.p>
        </div>
      </motion.div>
    </>
  )
}