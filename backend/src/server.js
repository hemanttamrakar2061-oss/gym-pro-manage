// backend/src/server.js
require('./config/env')
const express = require('express')
const cors = require('cors')
const http = require('http')
const { Server } = require('socket.io')
const { global: globalLimit } = require('./middleware/rateLimit')
const { FRONTEND_URL, PORT } = require('./config/env')

const app = express()
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: FRONTEND_URL, methods: ['GET','POST'] } })

app.use(cors({ origin: FRONTEND_URL, credentials: true }))
app.use(express.json())
app.use(globalLimit)

app.use('/api/auth', require('./routes/auth'))
app.use('/api/public', require('./routes/public'))
app.use('/api/member', require('./routes/member'))
app.use('/api/member/diet', require('./routes/diet'))
app.use('/api/trainer', require('./routes/trainer'))
app.use('/api/admin', require('./routes/admin'))
app.use('/api/chat', require('./routes/chat'))
app.use('/api/ai', require('./routes/ai'))

require('./sockets/chatSocket')(io)

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
})

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}
module.exports = { app, server }
