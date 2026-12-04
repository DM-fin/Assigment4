import { describe, it, mock, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import '../config.js';

let mockUser = null

beforeEach(() => {
    mockUser = null
})

mock.module('../src/databases/authdb.js', {
    exports: {
        getAuthUser: async () => mockUser
    }
})

const { verifyToken } = await import('../src/services/tokenService.js')
const SECRET = process.env.JWT_ACCESS_SECRET

if(!SECRET) {
    throw new Error('JWT_ACCESS_SECRET is not defined in the environment variables')
}

describe('verifyToken  ', () => {
    it('should return null when authorizationheaderis missing', async() => {
        const RESULT = await verifyToken(null)
        assert.equal(RESULT, null)
    })
       it('should return null for an invalid token', async() => {
        const RESULT = await verifyToken('Bearer invalid-token')
        assert.equal(RESULT, null)
    })

        it('should return null when the user does not exist', async() => {
        mockUser = null

        const token = jwt.sign({ username: 'testuser' }, SECRET)

        const RESULT = await verifyToken(`Bearer ${token}`)
        assert.equal(RESULT, null)
    })

        it('should return username for a valid token and existing user', async() => {
        mockUser = { 
            username: 'testuser',
            password: 'hashed-password'}

        const token = jwt.sign({ username: 'testuser' }, SECRET)

        const RESULT = await verifyToken(`Bearer ${token}`)
        assert.equal(RESULT, 'testuser')
    })
       
})