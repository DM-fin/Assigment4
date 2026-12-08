// requires npm install uuid
import { v4 as uuidv4 } from 'uuid'
import { addTodo,
         getTodos, 
         delByIdDb, 
         delAllTodos,
         getTodoByStateDb,
         getByIdDb,
         updateTodo } from '../databases/tododb.js'

// simulate the database
//const now = Date()

//const curDate = new Date(Date.now()).toLocaleString('en-FI')
//
//export const todos = [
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
const todoStates = ["todo", "doing", "done"]

//const todos = getTodos()

export async function postTodo(objTodo) {
    if (objTodo.title === undefined || objTodo.state === undefined){
        const err = new Error('Title or status underfined')
        err.status = 400
        throw err
    }
    //const curDate = new Date(Date.now()).toLocaleString('en-FI')
    const curDate = new Date()
    const newTodo = {
        "id": uuidv4(),
        "title": objTodo.title,
        "description": objTodo.description || null,
        "state": objTodo.state ? objTodo.state : "todo",
        "dueDate": objTodo.dueDate ? new Date(objTodo.dueDate) : null,
        "createdAt": curDate,
        "modifiedAt": curDate
    } 
    await addTodo(newTodo)
    return { ...newTodo, dueDate: newTodo.dueDate ? newTodo.dueDate.toLocaleString('en-FI') : null,
        createdAt: new Date(curDate).toLocaleString('en-FI'), 
        modifiedAt: new Date(curDate).toLocaleString('en-FI') }
}

//export function delByID(reqID) {
//    const delTodoIdx = todos.findIndex(item => item.id === reqID)
//    if (delTodoIdx === -1) {
//        const err = new Error(`Taks with ID ${reqID} not found`)
//        err.status = 404
//        throw(err)
//    }
//    todos.pop(delTodoIdx)
//    return `Task with ID ${reqID} deleted`
//    
//}
export async function delByID(reqID) {
    try {
        await delByIdDb(reqID)
        return `Task with ID ${reqID} deleted`
    } catch (error) {
        throw error
    }
}

export async function delAll() {
    try {
        await delAllTodos()
        return `All tasks deleted`
    }
    catch (error) {
        throw error
    }
}

export async function getAllTodo() {
    return await getTodos()
}

export async function getTodoByState(qState) {
    try {

        return await getTodoByStateDb(qState)
    }
    catch (error) {
        throw error
    }
}

//export function getTodoByState(qState) {
//    if (!todoStates.includes(qState)) {
//        const err = new Error("Invalid state-parameter in URL. Should be \"todo\", \"doing\" or \"done\"")  // "Invalid state-parameter in URL. Should be 'todo', 'doing' or 'done'"
//        err.status = 400
//        throw(err)
//    }
//    const filterTodos = todos.filter(item => item.state === qState)
//    if (filterTodos.length == 0) {
//        const err = new Error(`Record with the \"${qState}\" state not found`)  // Record with that state not found
//        err.status = 404
//        throw(err)
//    }
//    else return filterTodos
//}

//export function getTodoByStateCSV(qState) {
//    if (!todoStates.includes(qState)) {
//        const err = new Error("Invalid state-parameter in URL. Should be \"todo\", \"doing\" or \"done\"")  // "Invalid state-parameter in URL. Should be 'todo', 'doing' or 'done'"
//        err.status = 400
//        throw(err)
//    }
//    const filterTodos = todos.filter(item => item.state === qState)
//    
//    if (filterTodos.length == 0) {
//        const err = new Error(`Record with the \"${qState}\" state not found`)  // Record with that state not found
//        err.status = 404
//        throw(err)
//    }
//    else return jsonToCsv(filterTodos)
//}

export async function getTodoByStateCSV(qState) {
    try {
        const filterTodos = await getTodoByStateDb(qState)
        if (filterTodos.length == 0) {
            const err = new Error(`Record with the \"${qState}\" state not found`)  // Record with that state not found
            err.status = 404
            throw(err)
        }
        return jsonToCsv(filterTodos)
    }  catch (error) {  
        throw error
    }
}

//export function getTodoById (reqID) {
//    try {
//        return getByIdDb(reqID)
//    } catch (error) {
//        throw error
//    }
//}

export async function getTodoById(reqID) {
    try {
        return await getByIdDb(reqID)
    } catch (error) {
        throw error
    }
}

//export function putTodo(reqID, putTodoBody) {
//    if (!putTodoBody.title || !putTodoBody.state ){
//        const err = new Error('Title or status underfined')
//        err.status = 400
//        throw(err)
//    }
//
//    const todos = getTodos()
//    const putTodoIdx = todos.findIndex(item => item.id === reqID)
//    if (putTodoIdx === -1){
//        const err = new Error(`Taks with ID ${reqID} not found`)
//        err.status = 404
//        throw(err)
//    }
//    Object.assign(todos[putTodoIdx], putTodoBody)
//    return todos[putTodoIdx]
//}
export async function putTodo(reqID, putTodoBody) {
    
    try {
        putTodoBody.modifiedAt = new Date()
        putTodoBody.dueDate = putTodoBody.dueDate !== undefined ? putTodoBody.dueDate : null

        //console.log('putTodoBody:', putTodoBody)
        return await updateTodo(reqID, putTodoBody)
    } catch (error) {
        throw error
    }
}


function jsonToCsv(items) {
  if (!items || !items.length) {
    return '';
  }

  // Extract column headers from the first object
  const headers = Object.keys(items[0]);
  const csvRows = [headers.join(',')];

  for (const row of items) {
    const values = headers.map(header => {
      const val = row[header] ?? '';
      // Escape quotes and wrap in quotes if the value contains commas, quotes, or newlines
      const escaped = String(val).replace(/"/g, '""');
      return /[",\n]/.test(escaped) ? `"${escaped}"` : escaped;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}