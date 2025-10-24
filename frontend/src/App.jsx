import { AuthProvider } from './context/AuthContext'
import AppRoutes from './router/AppRoutes'
import Footer from './components/Footer'
import { ThemeProvider } from './components/ThemeProvider'
import { ToastContainer } from 'react-toastify'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col relative overflow-hidden">
          {/* Animated Background - Blue-Purple Only */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 animate-gradient-xy"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-200/30 via-violet-200/30 to-purple-200/30 animate-gradient-xy-reverse"></div>
          <div className="absolute inset-0 bg-gradient-to-bl from-indigo-100/40 via-blue-100/40 to-violet-100/40 animate-gradient-xy-slow"></div>
          
          {/* Content */}
          <div className="relative z-10 flex-1">
            <AppRoutes />
            <Footer />
            <ToastContainer 
              position="top-right" 
              autoClose={5000} 
              hideProgressBar={false} 
              newestOnTop 
              closeOnClick 
              rtl={false} 
              pauseOnFocusLoss 
              draggable 
              pauseOnHover
              className="responsive-toast"
            />
          </div>
        </div>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App