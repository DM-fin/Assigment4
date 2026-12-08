import { v4 as uuidv4 } from 'uuid'
import { pool } from './mariadb.js'

//const curDate = new Date(Date.now()).toLocaleString('en-FI')
//
//const todos = [
//    {
//      "id": uuidv4(),
//      "title": "Title of the task",
//      "description": "Description of the ask",
//      "state": "todo",
//      "dueDate": curDate,
//      "createdAt": curDate,
//      "modifiedAt": curDate
//    }
//]
//
//export const getTodos = () => {return todos}


export const getTodos = async () => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            `SELECT id, title, description, state, 
            DATE_FORMAT(dueDate, '%Y-%m-%d %H:%i:%s') AS dueDate,
            DATE_FORMAT(createdAt, '%Y-%m-%d %H:%i:%s') AS createdAt,
            DATE_FORMAT(updatedAt, '%Y-%m-%d %H:%i:%s') AS modifiedAt
            FROM todoitems`
        )

        //console.log(rows)
        return rows

    } catch (error) {
        throw error

    } finally {
        if (conn) {
            conn.release()
        }
    }
}
export const getTodoByStateDb = async (qState) => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            `SELECT id, title, description, state, 
            DATE_FORMAT(dueDate, '%Y-%m-%d %H:%i:%s') AS dueDate,
            DATE_FORMAT(createdAt, '%Y-%m-%d %H:%i:%s') AS createdAt,
            DATE_FORMAT(updatedAt, '%Y-%m-%d %H:%i:%s') AS modifiedAt
            FROM todoitems WHERE state = ?`,
            [qState]
        )

        //console.log(rows)
        return rows

    } catch (error) {
        throw error

    } finally {
        if (conn) {
            conn.release()
        }
    }
}
export const addTodo = async (todoItem) => {
    let conn

    try {
        conn = await pool.getConnection()

        const result = await conn.query(
            `INSERT INTO todoitems (id, title, description, state, dueDate, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [todoItem.id, todoItem.title, 
            todoItem.description, todoItem.state, 
            todoItem.dueDate, todoItem.createdAt, todoItem.modifiedAt]
        )
        await conn.commit();
        //console.log('Insert result:', result);

    } catch (error) {
        throw error

    } finally {
        if (conn) {
            conn.release()
        }
    }
}
export const delByIdDb = async (reqID) => {
    let conn

    try {
        conn = await pool.getConnection()

        const result = await conn.query(
            `DELETE FROM todoitems WHERE id = ?`,
            [reqID]
        )
        await conn.commit();
        if (result.affectedRows === 0) {
            const err = new Error(`Task with ID ${reqID} not found`)
            err.status = 404
            throw err
        }
        //console.log('Delete result:', result);

    } catch (error) {
        throw error

    } finally {
        if (conn) {
            conn.release()
        }
    }
}
export const delAllTodos = async () => {
    let conn

    try {
        conn = await pool.getConnection()

        const result = await conn.query(
            `DELETE FROM todoitems`
        )
        await conn.commit();
        //console.log('Delete result:', result);

    } catch (error) {
        throw error

    } finally {
        if (conn) {
            conn.release()
        }
    }
}

export const getByIdDb = async (reqID) => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            `SELECT id, title, description, state, 
            DATE_FORMAT(dueDate, '%Y-%m-%d %H:%i:%s') AS dueDate,
            DATE_FORMAT(createdAt, '%Y-%m-%d %H:%i:%s') AS createdAt,
            DATE_FORMAT(updatedAt, '%Y-%m-%d %H:%i:%s') AS modifiedAt
            FROM todoitems WHERE id = ?`,
            [reqID]
        )

        console.log(rows)
        if (rows.length === 0) {
            const err = new Error(`Task with ID ${reqID} not found`)
            err.status = 404
            throw err
        }
        return rows[0]

    } catch (error) {
        throw error

    } finally {
        if (conn) {
            conn.release()
        }
    }
}

export const updateTodo = async (reqID, putTodoBody) => {
    let conn
    try {
        conn = await pool.getConnection()
        const result = await conn.query(
            `UPDATE todoitems 
            SET title = ?, description = ?, state = ?, dueDate = ?, updatedAt = ?
            WHERE id = ?`,
            [putTodoBody.title, putTodoBody.description, putTodoBody.state, putTodoBody.dueDate, putTodoBody.modifiedAt, reqID]
        )
        await conn.commit();
        if (result.affectedRows === 0) {
            const err = new Error(`Task with ID ${reqID} not found`)
            err.status = 404
            throw err
        }
        return await getByIdDb(reqID)
    } catch (error) {
        throw error
    } finally {
        if (conn) {
            conn.release()
        }
    }
}