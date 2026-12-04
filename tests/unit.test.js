import { describe, it, mock, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import '../config.js'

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






const mockTodos = [];

mock.module('../src/databases/tododb.js', {
    exports: {
        getTodos: () => mockTodos
    }
});

// Adjust the path below if your todo service file has a different name
const {
    postTodo,
    delByID,
    delAll,
    getAllTodo,
    getTodoByState,
    getTodoByStateCSV,
    getTodoById,
    putTodo
} = await import('../src/services/todos.js');

beforeEach(() => {
    mockTodos.length = 0;
});

describe('Todo Service', () => {
    describe('postTodo', () => {
        it('should create and return a new todo item', () => {
            const input = {
                title: 'Test Task',
                description: 'Test Description',
                state: 'todo',
                dueDate: '2026-12-31'
            };

            const result = postTodo(input);

            assert.ok(result.id);
            assert.equal(result.title, 'Test Task');
            assert.equal(result.description, 'Test Description');
            assert.equal(result.state, 'todo');
            assert.equal(result.dueDate, '2026-12-31');
            assert.ok(result.createdAt);
            assert.ok(result.modifiedAt);
            assert.equal(mockTodos.length, 1);
        });

        it('should throw 400 error if title or state is missing', () => {
            assert.throws(
                () => postTodo({ state: 'todo' }),
                (err) => err.message === 'Title or status underfined' && err.status === 400
            );

            assert.throws(
                () => postTodo({ title: 'Missing State' }),
                (err) => err.message === 'Title or status underfined' && err.status === 400
            );
        });
    });

    describe('getAllTodo', () => {
        it('should return all todos', () => {
            mockTodos.push(
                { id: '1', title: 'Task 1', state: 'todo' },
                { id: '2', title: 'Task 2', state: 'done' }
            );

            const result = getAllTodo();
            assert.equal(result.length, 2);
            assert.deepEqual(result, mockTodos);
        });
    });

    describe('getTodoById', () => {
        it('should return the matching todo by ID', () => {
            const todo = { id: 'abc-123', title: 'Find me', state: 'doing' };
            mockTodos.push(todo);

            const result = getTodoById('abc-123');
            assert.deepEqual(result, todo);
        });

        it('should throw 404 error if ID is not found', () => {
            assert.throws(
                () => getTodoById('non-existent'),
                (err) => err.message === 'Taks with ID non-existent not found' && err.status === 404
            );
        });
    });

    describe('getTodoByState', () => {
        it('should return todos filtered by state', () => {
            mockTodos.push(
                { id: '1', title: 'Task 1', state: 'todo' },
                { id: '2', title: 'Task 2', state: 'doing' },
                { id: '3', title: 'Task 3', state: 'todo' }
            );

            const result = getTodoByState('todo');
            assert.equal(result.length, 2);
            assert.equal(result[0].id, '1');
            assert.equal(result[1].id, '3');
        });

        it('should throw 400 error for an invalid state', () => {
            assert.throws(
                () => getTodoByState('invalid-state'),
                (err) => err.status === 400
            );
        });

        it('should throw 404 error when no todos match the state', () => {
            mockTodos.push({ id: '1', title: 'Task 1', state: 'todo' });

            assert.throws(
                () => getTodoByState('done'),
                (err) => err.status === 404
            );
        });
    });

    describe('getTodoByStateCSV', () => {
        it('should return CSV string of filtered todos and escape commas/quotes', () => {
            mockTodos.push(
                { id: '1', title: 'Task, One', description: 'Say "Hi"', state: 'done' },
                { id: '2', title: 'Task Two', description: 'Normal', state: 'todo' }
            );

            const csv = getTodoByStateCSV('done');
            const expectedCsv = [
                'id,title,description,state',
                '1,"Task, One","Say ""Hi""",done'
            ].join('\n');

            assert.equal(csv, expectedCsv);
        });

        it('should throw 400 error for an invalid state', () => {
            assert.throws(
                () => getTodoByStateCSV('archived'),
                (err) => err.status === 400
            );
        });

        it('should throw 404 error when no todos match the state', () => {
            assert.throws(
                () => getTodoByStateCSV('doing'),
                (err) => err.status === 404
            );
        });
    });

    describe('putTodo', () => {
        it('should update an existing todo item', () => {
            mockTodos.push({ id: '1', title: 'Old Title', state: 'todo' });

            const updated = putTodo('1', { title: 'New Title', state: 'done' });

            assert.equal(updated.title, 'New Title');
            assert.equal(updated.state, 'done');
            assert.equal(mockTodos[0].title, 'New Title');
        });

        it('should throw 400 error if title or state is missing in body', () => {
            mockTodos.push({ id: '1', title: 'Old Title', state: 'todo' });

            assert.throws(
                () => putTodo('1', { title: '' }),
                (err) => err.message === 'Title or status underfined' && err.status === 400
            );
        });

        it('should throw 404 error if todo ID does not exist', () => {
            assert.throws(
                () => putTodo('999', { title: 'New', state: 'todo' }),
                (err) => err.message === 'Taks with ID 999 not found' && err.status === 404
            );
        });
    });

    describe('delByID', () => {
        it('should delete a todo by ID and return confirmation message', () => {
            mockTodos.push({ id: '1', title: 'Task 1', state: 'todo' });

            const result = delByID('1');

            assert.equal(result, 'Task with ID 1 deleted');
            assert.equal(mockTodos.length, 0);
        });

        it('should throw 404 error if ID does not exist', () => {
            assert.throws(
                () => delByID('missing-id'),
                (err) => err.message === 'Taks with ID missing-id not found' && err.status === 404
            );
        });
    });

    describe('delAll', () => {
        it('should clear all todos and return confirmation message', () => {
            mockTodos.push(
                { id: '1', title: 'Task 1', state: 'todo' },
                { id: '2', title: 'Task 2', state: 'done' }
            );

            const result = delAll();

            assert.equal(result, 'All tasks deleted');
            assert.equal(mockTodos.length, 0);
        });
    });
});
