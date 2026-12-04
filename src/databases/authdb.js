//const authUsers = [
//    { username: 'dm', password: 'pass' },
//    { username: 'user', password: 'pass' }
//]
//export const getAuthUser = (username) => {
//    return authUsers.find(u => u.username === username)
//}

//    { username: 'jk', password: 'sala' },
//    { username: 'pl', password: 'pass' }

import { pool } from './mariadb.js'

export const getAuthUser = async (username) => {
    let conn

    try {
        conn = await pool.getConnection()

        const rows = await conn.query(
            'SELECT username, password FROM auth WHERE username = ? LIMIT 1',
            [username]
        )

        return rows.length > 0 ? rows[0] : null

    } catch (error) {
        throw error

    } finally {
        if (conn) {
            conn.release()
        }
    }
}
