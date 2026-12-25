const express = require('express')
const bcrypt = require('bcryptjs')
const User = require('../models/User')
const { protect, signToken } = require('../middleware/auth')

const router = express.Router()
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone = '' } = req.body || {}
    if (!name || name.trim().length < 2) return res.status(400).json({ message: 'Please enter your full name.' })
    if (!EMAIL_RE.test(email || '')) return res.status(400).json({ message: 'Please enter a valid email address.' })
    if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' })

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) return res.status(409).json({ message: 'An account with this email already exists. Please log in.' })

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ name: name.trim(), email, passwordHash, phone })
    return res.status(201).json({ token: signToken(user), user: user.toPublic() })
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed. Please try again.' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {}
    if (!EMAIL_RE.test(email || '') || !password) {
      return res.status(400).json({ message: 'Enter your email and password.' })
    }
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }
    return res.json({ token: signToken(user), user: user.toPublic() })
  } catch (error) {
    return res.status(500).json({ message: 'Login failed. Please try again.' })
  }
})

router.get('/me', protect, (req, res) => res.json({ user: req.user.toPublic() }))

module.exports = router
