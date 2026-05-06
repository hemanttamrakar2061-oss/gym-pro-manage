// backend/tests/auth.test.js
const request = require('supertest')
process.env.JWT_SECRET = 'test_secret'
process.env.DATABASE_PATH = ':memory:'
process.env.NODE_ENV = 'test'
const { app, server } = require('../src/server')
const db = require('../src/config/db')

afterAll(() => server.close())

describe('POST /api/auth/register', () => {
  it('creates a member and returns token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      full_name: 'Test User', email: 'test@test.com', password: 'password123'
    })
    expect(res.status).toBe(201)
    expect(res.body.token).toBeDefined()
    expect(res.body.user.role).toBe('member')
  })

  it('rejects duplicate email', async () => {
    await request(app).post('/api/auth/register').send({
      full_name: 'A', email: 'dupe@test.com', password: 'password123'
    })
    const res = await request(app).post('/api/auth/register').send({
      full_name: 'B', email: 'dupe@test.com', password: 'password123'
    })
    expect(res.status).toBe(409)
  })
})

describe('POST /api/auth/login', () => {
  beforeAll(async () => {
    await request(app).post('/api/auth/register').send({
      full_name: 'Login Test', email: 'login@test.com', password: 'password123'
    })
  })

  it('returns token on valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@test.com', password: 'password123'
    })
    expect(res.status).toBe(200)
    expect(res.body.token).toBeDefined()
  })

  it('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@test.com', password: 'wrongpass'
    })
    expect(res.status).toBe(401)
  })
})

describe('GET /api/auth/me', () => {
  it('returns user when token is valid', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      full_name: 'Me Test', email: 'me@test.com', password: 'password123'
    })
    const res = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`)
    expect(res.status).toBe(200)
    expect(res.body.email).toBe('me@test.com')
  })

  it('rejects missing token', async () => {
    const res = await request(app).get('/api/auth/me')
    expect(res.status).toBe(401)
  })
})
