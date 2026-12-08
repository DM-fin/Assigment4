import { describe, it, mock, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import '../config.js';

let mockUser = null;

beforeEach(() => {
    mockUser = null;
});

mock.module('../src/databases/authdb.js', {
    exports: {
        getAuthUser: async () => mockUser
    }
});

const { verifyToken } = await import('../src/services/tokenService.js');
const SECRET = process.env.JWT_ACCESS_SECRET;

if (!SECRET) {
    throw new Error('JWT_ACCESS_SECRET is not defined in the environment variables');
}

describe('verifyToken', () => {
    it('should return null when authorization header is missing', async () => {
        const RESULT = await verifyToken(null);
        assert.equal(RESULT, null);
    });

    it('should return null for an invalid token', async () => {
        const RESULT = await verifyToken('Bearer invalid-token');
        assert.equal(RESULT, null);
    });

    it('should return null when the user does not exist', async () => {
        mockUser = null;
        const token = jwt.sign({ username: 'testuser' }, SECRET);

        const RESULT = await verifyToken(`Bearer ${token}`);
        assert.equal(RESULT, null);
    });

    it('should return username for a valid token and existing user', async () => {
        mockUser = {
            username: 'testuser',
            password: 'hashed-password'
        };
        const token = jwt.sign({ username: 'testuser' }, SECRET);

        const RESULT = await verifyToken(`Bearer ${token}`);
        assert.equal(RESULT, 'testuser');
    });
});

const mockTodos = [];

mock.module('../src/databases/tododb.js', {
    exports: {
        getTodos: async () => mockTodos,
        getTodoByStateDb: async (state) => mockTodos.filter(t => t.state === state),
        addTodo: async (todo) => {
            mockTodos.push(todo);
        },
        getByIdDb: async (id) => {
            const found = mockTodos.find(t => t.id === id);
            if (!found) {
                const err = new Error(`Task with ID ${id} not found`);
                err.status = 404;
                throw err;
            }
            return found;
        },
        updateTodo: async (id, updated) => {
            const index = mockTodos.findIndex(t => t.id === id);
            if (index === -1) {
                const err = new Error(`Task with ID ${id} not found`);
                err.status = 404;
                throw err;
            }
            mockTodos[index] = { ...mockTodos[index], ...updated };
            return mockTodos[index];
        },
        delByIdDb: async (id) => {
            const index = mockTodos.findIndex(t => t.id === id);
            if (index === -1) {
                const err = new Error(`Task with ID ${id} not found`);
                err.status = 404;
                throw err;
            }
            mockTodos.splice(index, 1);
        },
        delAllTodos: async () => {
            mockTodos.length = 0;
        }
    }
});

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
        it('should create and return a new todo item', async () => {
            const input = {
                title: 'Test Task',
                description: 'Test Description',
                state: 'todo',
                dueDate: '2026-12-31'
            };

            const result = await postTodo(input);

            assert.ok(result.id);
            assert.equal(result.title, 'Test Task');
            assert.equal(result.description, 'Test Description');
            assert.equal(result.state, 'todo');
            assert.ok(result.dueDate);
            assert.ok(result.createdAt);
            assert.ok(result.modifiedAt);
            assert.equal(mockTodos.length, 1);
        });

        it('should throw 400 error if title or state is missing', async () => {
            await assert.rejects(
                async () => await postTodo({ state: 'todo' }),
                (err) => err.message === 'Title or status underfined' && err.status === 400
            );

            await assert.rejects(
                async () => await postTodo({ title: 'Missing State' }),
                (err) => err.message === 'Title or status underfined' && err.status === 400
            );
        });
    });

    describe('getAllTodo', () => {
        it('should return all todos', async () => {
            mockTodos.push(
                { id: '1', title: 'Task 1', state: 'todo' },
                { id: '2', title: 'Task 2', state: 'done' }
            );

            const result = await getAllTodo();
            assert.equal(result.length, 2);
            assert.deepEqual(result, mockTodos);
        });
    });

    describe('getTodoById', () => {
        it('should return the matching todo by ID', async () => {
            const todo = { id: 'abc-123', title: 'Find me', state: 'doing' };
            mockTodos.push(todo);

            const result = await getTodoById('abc-123');
            assert.deepEqual(result, todo);
        });

        it('should throw 404 error if ID is not found', async () => {
            await assert.rejects(
                async () => await getTodoById('non-existent'),
                (err) => err.status === 404
            );
        });
    });

    describe('getTodoByState', () => {
        it('should return todos filtered by state', async () => {
            mockTodos.push(
                { id: '1', title: 'Task 1', state: 'todo' },
                { id: '2', title: 'Task 2', state: 'doing' },
                { id: '3', title: 'Task 3', state: 'todo' }
            );

            const result = await getTodoByState('todo');
            assert.equal(result.length, 2);
            assert.equal(result[0].id, '1');
            assert.equal(result[1].id, '3');
        });

        it('should return empty array when no todos match the state', async () => {
            mockTodos.push({ id: '1', title: 'Task 1', state: 'todo' });

            const result = await getTodoByState('done');
            assert.deepEqual(result, []);
        });
    });

    describe('getTodoByStateCSV', () => {
        it('should return CSV string of filtered todos and escape commas/quotes', async () => {
            mockTodos.push(
                { id: '1', title: 'Task, One', description: 'Say "Hi"', state: 'done' },
                { id: '2', title: 'Task Two', description: 'Normal', state: 'todo' }
            );

            const csv = await getTodoByStateCSV('done');
            const expectedCsv = [
                'id,title,description,state',
                '1,"Task, One","Say ""Hi""",done'
            ].join('\n');

            assert.equal(csv, expectedCsv);
        });

        it('should throw 404 error when no todos match the state', async () => {
            await assert.rejects(
                async () => await getTodoByStateCSV('doing'),
                (err) => err.status === 404
            );
        });
    });

    describe('putTodo', () => {
        it('should update an existing todo item', async () => {
            mockTodos.push({ id: '1', title: 'Old Title', state: 'todo' });

            const updated = await putTodo('1', { title: 'New Title', state: 'done' });

            assert.equal(updated.title, 'New Title');
            assert.equal(updated.state, 'done');
        });

        it('should throw 404 error if todo ID does not exist', async () => {
            await assert.rejects(
                async () => await putTodo('999', { title: 'New', state: 'todo' }),
                (err) => err.status === 404
            );
        });
    });

    describe('delByID', () => {
        it('should delete a todo by ID and return confirmation message', async () => {
            mockTodos.push({ id: '1', title: 'Task 1', state: 'todo' });

            const result = await delByID('1');

            assert.equal(result, 'Task with ID 1 deleted');
            assert.equal(mockTodos.length, 0);
        });

        it('should throw 404 error if ID does not exist', async () => {
            await assert.rejects(
                async () => await delByID('missing-id'),
                (err) => err.status === 404
            );
        });
    });

    describe('delAll', () => {
        it('should clear all todos and return confirmation message', async () => {
            mockTodos.push(
                { id: '1', title: 'Task 1', state: 'todo' },
                { id: '2', title: 'Task 2', state: 'done' }
            );

            const result = await delAll();

            assert.equal(result, 'All tasks deleted');
            assert.equal(mockTodos.length, 0);
        });
    });
});
