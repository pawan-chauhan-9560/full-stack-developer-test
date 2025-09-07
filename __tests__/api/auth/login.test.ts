import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/login/route'

// Mock the database
jest.mock('@/lib/db', () => ({
  db: {
    user: {
      findUnique: jest.fn(),
    },
  },
}))

// Mock auth functions
jest.mock('@/lib/auth', () => ({
  verifyPassword: jest.fn(),
  createAuthResponse: jest.fn(),
}))

describe('/api/auth/login', () => {
  const mockUser = {
    id: 'user123',
    email: 'test@example.com',
    name: 'Test User',
    passwordHash: 'hashedpassword',
    avatar: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should login user with valid credentials', async () => {
    const { db } = require('@/lib/db')
    const { verifyPassword, createAuthResponse } = require('@/lib/auth')

    db.user.findUnique.mockResolvedValue(mockUser)
    verifyPassword.mockResolvedValue(true)
    createAuthResponse.mockResolvedValue({
      user: { id: mockUser.id, email: mockUser.email, name: mockUser.name },
      token: 'mock-token'
    })

    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.message).toBe('Login successful')
    expect(db.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'test@example.com' }
    })
  })

  it('should reject login with invalid email', async () => {
    const { db } = require('@/lib/db')
    
    db.user.findUnique.mockResolvedValue(null)

    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'nonexistent@example.com',
        password: 'password123'
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('Invalid email or password')
  })

  it('should reject login with invalid password', async () => {
    const { db } = require('@/lib/db')
    const { verifyPassword } = require('@/lib/auth')

    db.user.findUnique.mockResolvedValue(mockUser)
    verifyPassword.mockResolvedValue(false)

    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'wrongpassword'
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBe('Invalid email or password')
  })

  it('should validate input data', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'invalid-email',
        password: ''
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Invalid input data')
  })
})