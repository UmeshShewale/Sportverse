import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaLinkedin, FaEnvelope, FaGithub, FaGlobe, FaUsers, FaCode, FaDatabase, FaMobile, FaShieldAlt, FaTrophy, FaChartLine, FaHandshake, FaPhone, FaMapMarkerAlt } from 'react-icons/fa'

const AboutUs = () => {
  const [activeTab, setActiveTab] = useState('team')

  const teamMembers = [
    {
      name: 'Ankita Dhumal',
      role: 'Full Stack Developer',
      email: 'ankitadhumal219@gmail.com',
      linkedin: 'https://www.linkedin.com/in/ankitadhumal1',
      prn: '250240520011',
      image: '/src/assets/Ankita.jpg',
      description: 'Full-stack developer with expertise in both frontend and backend technologies. Specializes in React.js development, modern UI/UX design, and creating responsive web applications.',
      skills: ['React.js', 'JavaScript', 'CSS3', 'HTML5', 'UI/UX Design']
    },
    {
      name: 'Shruti Patil',
      role: 'Full Stack Developer',
      email: 'Shrutipatil1103@gmail.com',
      linkedin: 'https://www.linkedin.com/in/shruti-patil-43394a225/',
      prn: '250240520083',
      image: '/src/assets/SHRUTI_PATIL_JH.jpeg.jpg',
      description: 'Full-stack developer with expertise in both frontend and backend technologies. Specializes in Spring Boot development, database management, and building scalable server-side applications.',
      skills: ['Spring Boot', 'Java', 'MySQL', 'REST APIs', 'Database Design']
    },
    {
      name: 'Umesh Pramod Shewale',
      role: 'Full Stack Developer',
      email: 'umeshshewale23@gmail.com',
      linkedin: 'https://www.linkedin.com/in/umeshshewale?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app',
      prn: '250240320127',
      image: '/src/assets/Umesh.jpg',
      description: 'Full-stack developer with expertise in both frontend and backend technologies. Specializes in real-time applications, WebSocket implementation, and payment gateway integrations.',
      skills: ['React.js', 'Spring Boot', 'WebSockets', 'Payment Integration', 'Real-time Systems']
    },
    {
      name: 'Fardeen Khan',
      role: 'Full Stack Developer',
      email: 'khanfardeen212@gmail.com',
      linkedin: 'https://www.linkedin.com/in/fardeen-khan-581135294?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app',
      prn: '250240520019',
      image: '/src/assets/Fardeen.jpg',
      description: 'Full-stack developer with expertise in both frontend and backend technologies. Specializes in DevOps practices, system architecture design, and infrastructure management.',
      skills: ['DevOps', 'System Architecture', 'Docker', 'CI/CD', 'Cloud Services']
    },
    {
      name: 'Omkar Sonamale',
      role: 'Full Stack Developer',
      email: 'omkar@gmail.com',
      linkedin: 'https://www.linkedin.com/in/omkar-sonamale-581135294?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app',
      prn: '250240320070',
      image: '/src/assets/Omkar.png',
      description: 'Full-stack developer with expertise in both frontend and backend technologies. Specializes in automated testing, quality assurance processes, and comprehensive testing strategies.',
      skills: ['Testing', 'Quality Assurance', 'Automation', 'Bug Tracking', 'Performance Testing']
    }
  ]

  const projectFeatures = [
    {
      icon: <FaTrophy className="text-3xl sm:text-4xl text-yellow-400" />,
      title: 'Tournament Management',
      description: 'Streamlined tournament organization with automated player registration, team formation, and real-time auction management for small-scale tournaments.'
    },
    {
      icon: <FaUsers className="text-3xl sm:text-4xl text-blue-400" />,
      title: 'Player & Team Management',
      description: 'Comprehensive profiles for players and teams with detailed statistics, achievements, and performance tracking for better team building.'
    },
    {
      icon: <FaChartLine className="text-3xl sm:text-4xl text-green-400" />,
      title: 'Live Auction System',
      description: 'Real-time bidding platform with instant updates, secure payment processing, and transparent auction history for fair player allocation.'
    },
    {
      icon: <FaShieldAlt className="text-3xl sm:text-4xl text-purple-400" />,
      title: 'Secure Payment Integration',
      description: 'Safe and reliable payment processing with Razorpay integration for seamless registration and auction payments with multiple payment options.'
    },
    {
      icon: <FaMobile className="text-3xl sm:text-4xl text-pink-400" />,
      title: 'Responsive Design',
      description: 'Mobile-first approach ensuring optimal experience across all devices and screen sizes for better accessibility and user engagement.'
    },
    {
      icon: <FaHandshake className="text-3xl sm:text-4xl text-orange-400" />,
      title: 'Community Building',
      description: 'Fosters sports community by connecting players, teams, and organizers in a unified platform for better collaboration and networking.'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-darkBlue-900 via-purple-900 to-darkBlue-800">
      {/* Header */}
      <div className="container-responsive py-responsive">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h1 className="text-responsive-4xl font-bebas text-white mb-4">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-electricBlue">
              Our
            </span>{' '}
            <span className="text-white">Team</span>
          </h1>
          <p className="text-responsive-base text-purple-300 max-w-2xl mx-auto px-4">
            We are a passionate team of full-stack developers dedicated to revolutionizing sports tournament management through innovative technology solutions.
          </p>
        </motion.div>

        {/* Navigation Tabs */}
        <div className="flex justify-center mb-6 sm:mb-8">
          <div className="flex bg-darkBlue-700 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('team')}
              className={`btn-touch rounded-md text-responsive-sm font-medium transition-all flex items-center ${
                activeTab === 'team'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <FaUsers className="mr-2" />
              Our Team
            </button>
            <button
              onClick={() => setActiveTab('project')}
              className={`btn-touch rounded-md text-responsive-sm font-medium transition-all flex items-center ${
                activeTab === 'project'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <FaCode className="mr-2" />
              Our Project
            </button>
          </div>
        </div>

        {/* Team Section */}
        {activeTab === 'team' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12"
          >
            {teamMembers.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-darkBlue-800 rounded-2xl p-6 border border-purple-600/20 hover:border-purple-500/40 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 group"
              >
                <div className="text-center mb-6">
                  <div className="relative inline-block">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-32 h-32 rounded-full object-cover border-4 border-purple-500/30 shadow-lg group-hover:border-purple-400 transition-all duration-300"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full w-6 h-6 flex items-center justify-center">
                      <FaCode className="text-white text-xs" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-white mt-4 group-hover:text-purple-300 transition-colors">{member.name}</h3>
                  <p className="text-purple-400 text-sm mb-2">{member.role}</p>
                  <p className="text-gray-400 text-xs">PRN: {member.prn}</p>
                </div>

                <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                  {member.description}
                </p>

                <div className="mb-4">
                  <h4 className="text-purple-300 text-sm font-medium mb-2">Skills:</h4>
                  <div className="flex flex-wrap gap-1">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 bg-purple-600/20 text-purple-300 text-xs rounded-full border border-purple-500/30"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center space-x-4">
                  <a
                    href={`mailto:${member.email}`}
                    className="text-purple-400 hover:text-white transition-colors p-2 rounded-full hover:bg-purple-600/20 btn-touch"
                    title="Email"
                  >
                    <FaEnvelope size={18} />
                  </a>
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-400 hover:text-white transition-colors p-2 rounded-full hover:bg-purple-600/20 btn-touch"
                    title="LinkedIn"
                  >
                    <FaLinkedin size={18} />
                  </a>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Project Section */}
        {activeTab === 'project' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="space-responsive"
          >
            {/* Project Overview */}
            <div className="bg-darkBlue-800 rounded-2xl p-8 border border-purple-600/20">
              <h2 className="text-3xl font-bebas text-white mb-6 text-center">
                SportVerse - Tournament Management Platform
              </h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold text-purple-300 mb-4">Our Mission</h3>
                  <p className="text-gray-300 leading-relaxed mb-4">
                    To revolutionize small-scale tournament management by providing a comprehensive, 
                    user-friendly platform that streamlines player registration, team formation, 
                    and live auction processes for local sports communities.
                  </p>
                  <p className="text-gray-300 leading-relaxed">
                    We believe that every tournament, regardless of size, deserves professional-grade 
                    management tools that enhance the experience for organizers, players, and spectators alike.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-purple-300 mb-4">How We Help</h3>
                  <ul className="text-gray-300 space-y-2">
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">•</span>
                      Automated player registration with secure payment processing
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">•</span>
                      Real-time live auction system for team formation
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">•</span>
                      Comprehensive tournament management dashboard
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">•</span>
                      Transparent bidding history and payment tracking
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">•</span>
                      Mobile-responsive design for accessibility
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Project Benefits */}
            <div className="bg-darkBlue-800 rounded-2xl p-8 border border-purple-600/20">
              <h3 className="text-2xl font-bebas text-white mb-6 text-center">Why Choose SportVerse?</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-purple-300 font-semibold mb-4">For Tournament Organizers</h4>
                  <ul className="text-gray-300 space-y-2">
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">✓</span>
                      Streamlined player registration and management
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">✓</span>
                      Automated payment collection and tracking
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">✓</span>
                      Real-time auction system for team formation
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">✓</span>
                      Comprehensive tournament analytics and reporting
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-purple-300 font-semibold mb-4">For Players & Teams</h4>
                  <ul className="text-gray-300 space-y-2">
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">✓</span>
                      Easy registration and profile management
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">✓</span>
                      Transparent bidding process for team selection
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">✓</span>
                      Secure payment processing with multiple options
                    </li>
                    <li className="flex items-start">
                      <span className="text-purple-400 mr-2">✓</span>
                      Access to tournament history and statistics
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectFeatures.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-darkBlue-800 rounded-xl p-6 border border-purple-600/20 hover:border-purple-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20"
                >
                  <div className="text-center mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-white text-center mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-300 text-sm text-center leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Technology Stack */}
            <div className="bg-darkBlue-800 rounded-2xl p-8 border border-purple-600/20">
              <h3 className="text-2xl font-bebas text-white mb-6 text-center">Technology Stack</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="bg-purple-600/20 rounded-lg p-4 mb-3">
                    <FaCode className="text-4xl text-purple-400 mx-auto" />
                  </div>
                  <h4 className="text-white font-semibold">Frontend</h4>
                  <p className="text-gray-400 text-sm">React.js, Tailwind CSS, Framer Motion</p>
                </div>
                <div className="text-center">
                  <div className="bg-blue-600/20 rounded-lg p-4 mb-3">
                    <FaDatabase className="text-4xl text-blue-400 mx-auto" />
                  </div>
                  <h4 className="text-white font-semibold">Backend</h4>
                  <p className="text-gray-400 text-sm">Spring Boot, Java, MySQL</p>
                </div>
                <div className="text-center">
                  <div className="bg-green-600/20 rounded-lg p-4 mb-3">
                    <FaMobile className="text-4xl text-green-400 mx-auto" />
                  </div>
                  <h4 className="text-white font-semibold">Real-time</h4>
                  <p className="text-gray-400 text-sm">WebSockets, STOMP</p>
                </div>
                <div className="text-center">
                  <div className="bg-orange-600/20 rounded-lg p-4 mb-3">
                    <FaShieldAlt className="text-4xl text-orange-400 mx-auto" />
                  </div>
                  <h4 className="text-white font-semibold">Payment</h4>
                  <p className="text-gray-400 text-sm">Razorpay Integration</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Contact Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-darkBlue-800 rounded-2xl p-8 border border-purple-600/20 mt-12"
        >
          <h3 className="text-2xl font-bebas text-white mb-6 text-center">Get In Touch</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-purple-300 font-semibold mb-4">Contact Information</h4>
              <div className="space-y-3">
                <div className="flex items-center text-gray-300">
                  <FaEnvelope className="text-purple-400 mr-3 flex-shrink-0" />
                  <span>sportverse.team@gmail.com</span>
                </div>
                <div className="flex items-center text-gray-300">
                  <FaPhone className="text-purple-400 mr-3 flex-shrink-0" />
                  <span>+91 98765 43210</span>
                </div>
                <div className="flex items-center text-gray-300">
                  <FaMapMarkerAlt className="text-purple-400 mr-3 flex-shrink-0" />
                  <span>Mumbai, Maharashtra, India</span>
                </div>
                <div className="flex items-center text-gray-300">
                  <FaGlobe className="text-purple-400 mr-3 flex-shrink-0" />
                  <span>www.sportverse.com</span>
                </div>
                <div className="flex items-center text-gray-300">
                  <FaGithub className="text-purple-400 mr-3 flex-shrink-0" />
                  <span>github.com/sportverse-team</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-purple-300 font-semibold mb-4">About SportVerse</h4>
              <div className="space-y-3">
                <div className="text-gray-300">
                  <p className="mb-2">SportVerse is a revolutionary sports auction platform designed to streamline tournament management and player bidding processes.</p>
                  <p className="mb-2">Our platform connects players, teams, and organizers in a unified ecosystem, making sports tournament management efficient and transparent.</p>
                  <p>Built with modern technologies and responsive design principles, SportVerse ensures the best user experience across all devices.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default AboutUs
