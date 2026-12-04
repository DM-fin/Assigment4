//import { getAllUsers, getUserById, addUser } from './databases/usersdb.js'
import { login } from './src/services/authServices.js'
import { getAllTodo, getTodoById, postTodo, putTodo, delByID, delAll, getTodoByState, getTodoByStateCSV } from "./src/services/todos.js"

export const resolvers = {
    Query: {
        //getAllUsers: async () => getAllUsers(),
        //getUserById: async (_, args) => getUserById(args.id)
        getAllTodo: (parent, _, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return getAllTodo()
        },
        getTodoById: (parent, {id}, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return getTodoById(id)
        },
        getTodoByState: (parent, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return getTodoByState(args.state)
        },
        getTodoByStateCSV: (parent, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return getTodoByStateCSV(args.state)
        }
    },
    Mutation: {
        login: (_, { username, password }) => login(username, password),
    //    addUser: (_, args) => addUser(args)
        CreateTodo: (parent, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return postTodo(args.task)
        },
        UpdateTodo: (parent, {id, task}, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return putTodo(id, task)
        },
        DeleteTodoById: (parent, args, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return delByID(args.id)
        },
        DeleteAllTodo: (parent, _, context) => {
            if(!context.user) {
                throw new Error('Not authenticated')
            }
            return delAll()
        }
    }
}