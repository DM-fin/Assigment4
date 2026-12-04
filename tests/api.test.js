import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import request from 'supertest'
import { describe, it, before, after } from 'node:test'

const API_URL = 'http://localhost:4000'
let serverProcess
let authToken
let createdTodoId

const sendGraphQL = async (query, variables = {}, token = null) => {
  const req = request(API_URL)
    .post('/')
    .send({ query, variables })

  if (token) {
    req.set('Authorization', `Bearer ${token}`)
  }

  return req
}

describe('GraphQL API', () => {
  before(async () => {
    serverProcess = spawn('node', ['./app.js'], {
      stdio: 'inherit',
    })

    let ready = false
    for (let i = 0; i < 30; i++) {
      try {
        await request(API_URL)
          .post('/')
          .send({ query: '{ __typename }' })
        ready = true
        break
      } catch (err) {
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
    }

    if (!ready) throw new Error('API server did not start')
  })

  // 1. Authentication Checks
  describe('Authentication Checks', () => {
    it('should reject unauthenticated requests to getAllTodo', async () => {
      const res = await sendGraphQL(`
        query {
          getAllTodo {
            id
            title
            state
          }
        }
      `)

      assert.equal(res.status, 200)
      assert.ok(res.body.errors, 'Expected GraphQL errors for unauthenticated request')
      assert.equal(res.body.errors[0].message, 'Not authenticated')
    })

    it('should log in and return a valid token', async () => {
      // TODO: Replace with valid test credentials from your usersdb
      const res = await sendGraphQL(
        `
        mutation Login($username: String!, $password: String!) {
          login(username: $username, password: $password) {
            username
            access_token
            token_type
            expires_in
          }
        }
      `,
        { username: 'jk', password: 'sala' }
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.ok(res.body.data.login.access_token, 'Expected login to return an access_token')

      authToken = res.body.data.login.access_token
    })
  })

  // 2. Todos CRUD & Queries
  describe('Todos CRUD & Queries', () => {
    it('should create a new todo (CreateTodo)', async () => {
      const newTask = {
        title: 'Write integration tests',
        description: 'Cover all GraphQL queries and mutations',
        state: 'todo',
        dueDate: '2026-12-31',
      }

      const res = await sendGraphQL(
        `
        mutation CreateTodo($task: NewTodo!) {
          CreateTodo(task: $task) {
            id
            title
            description
            state
            dueDate
          }
        }
      `,
        { task: newTask },
        authToken
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.equal(res.body.data.CreateTodo.title, newTask.title)
      assert.equal(res.body.data.CreateTodo.state, 'todo')
      assert.ok(res.body.data.CreateTodo.id, 'Expected created todo to have an ID')

      createdTodoId = res.body.data.CreateTodo.id
    })

    it('should fetch all todos (getAllTodo)', async () => {
      const res = await sendGraphQL(
        `
        query {
          getAllTodo {
            id
            title
            description
            state
          }
        }
      `,
        {},
        authToken
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.ok(Array.isArray(res.body.data.getAllTodo))
      assert.ok(res.body.data.getAllTodo.length > 0)
    })

    it('should fetch a single todo by ID (getTodoById)', async () => {
      const res = await sendGraphQL(
        `
        query GetTodoById($id: ID!) {
          getTodoById(id: $id) {
            id
            title
            state
          }
        }
      `,
        { id: createdTodoId },
        authToken
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.equal(res.body.data.getTodoById.id, createdTodoId)
      assert.equal(res.body.data.getTodoById.title, 'Write integration tests')
    })

    it('should update an existing todo (UpdateTodo)', async () => {
      const updatedTask = {
        title: 'Updated integration tests',
        description: 'Updated description',
        state: 'doing',
        dueDate: '2026-12-31',
      }

      const res = await sendGraphQL(
        `
        mutation UpdateTodo($id: ID!, $task: NewTodo!) {
          UpdateTodo(id: $id, task: $task) {
            id
            title
            state
          }
        }
      `,
        { id: createdTodoId, task: updatedTask },
        authToken
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.equal(res.body.data.UpdateTodo.title, 'Updated integration tests')
      assert.equal(res.body.data.UpdateTodo.state, 'doing')
    })

    it('should fetch todos filtered by state (getTodoByState)', async () => {
      const res = await sendGraphQL(
        `
        query GetTodoByState($state: TodoState!) {
          getTodoByState(state: $state) {
            id
            title
            state
          }
        }
      `,
        { state: 'doing' },
        authToken
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.ok(Array.isArray(res.body.data.getTodoByState))
      assert.ok(res.body.data.getTodoByState.some((t) => t.id === createdTodoId))
    })

    it('should fetch todos by state as CSV (getTodoByStateCSV)', async () => {
      const res = await sendGraphQL(
        `
        query GetTodoByStateCSV($state: TodoState!) {
          getTodoByStateCSV(state: $state)
        }
      `,
        { state: 'doing' },
        authToken
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.equal(typeof res.body.data.getTodoByStateCSV, 'string')
      assert.ok(res.body.data.getTodoByStateCSV.includes('Updated integration tests'))
    })

    it('should delete a todo by ID (DeleteTodoById)', async () => {
      const res = await sendGraphQL(
        `
        mutation DeleteTodoById($id: ID!) {
          DeleteTodoById(id: $id)
        }
      `,
        { id: createdTodoId },
        authToken
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.equal(typeof res.body.data.DeleteTodoById, 'string')
    })

    it('should delete all todos (DeleteAllTodo)', async () => {
      const res = await sendGraphQL(
        `
        mutation {
          DeleteAllTodo
        }
      `,
        {},
        authToken
      )

      assert.equal(res.status, 200)
      assert.ifError(res.body.errors)
      assert.equal(typeof res.body.data.DeleteAllTodo, 'string')

      const checkRes = await sendGraphQL(`query { getAllTodo { id } }`, {}, authToken)
      if (checkRes.body.data?.getAllTodo) {
        assert.equal(checkRes.body.data.getAllTodo.length, 0)
      } else {
        assert.ok(checkRes.body.errors, 'Expected an error or empty list when no todos remain')
      }
    })

  })

  after(async () => {
    if (serverProcess && serverProcess.exitCode === null) {
      serverProcess.kill('SIGTERM')
      await once(serverProcess, 'exit')
    }
  })
})
