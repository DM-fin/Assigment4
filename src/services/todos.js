// requires npm install uuid
import { v4 as uuidv4 } from 'uuid'
import { getTodos } from '../databases/tododb.js'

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

const todos = getTodos()

export function postTodo(objTodo) {
    if (objTodo.title === undefined || objTodo.state === undefined){
        const err = new Error('Title or status underfined')
        err.status = 400
        throw err
    }
    const curDate = new Date(Date.now()).toLocaleString('en-FI')
    const newTodo = {
        "id": uuidv4(),
        "title": objTodo.title,
        "description": objTodo.description,
        "state": objTodo.state,
        "dueDate": objTodo.dueDate,
        "createdAt": curDate,
        "modifiedAt": curDate
    } 
    getTodos().push(newTodo)
    return newTodo
}

export function delByID(reqID) {
    const delTodoIdx = todos.findIndex(item => item.id === reqID)
    if (delTodoIdx === -1) {
        const err = new Error(`Taks with ID ${reqID} not found`)
        err.status = 404
        throw(err)
    }
    todos.pop(delTodoIdx)
    return `Task with ID ${reqID} deleted`
    
}

export function delAll() {
    todos.length = 0
    return `All tasks deleted`
    
}

export function getAllTodo() {
    return getTodos()
}

export function getTodoByState(qState) {
    if (!todoStates.includes(qState)) {
        const err = new Error("Invalid state-parameter in URL. Should be \"todo\", \"doing\" or \"done\"")  // "Invalid state-parameter in URL. Should be 'todo', 'doing' or 'done'"
        err.status = 400
        throw(err)
    }
    const filterTodos = todos.filter(item => item.state === qState)
    if (filterTodos.length == 0) {
        const err = new Error(`Record with the \"${qState}\" state not found`)  // Record with that state not found
        err.status = 404
        throw(err)
    }
    else return filterTodos
}
export function getTodoByStateCSV(qState) {
    if (!todoStates.includes(qState)) {
        const err = new Error("Invalid state-parameter in URL. Should be \"todo\", \"doing\" or \"done\"")  // "Invalid state-parameter in URL. Should be 'todo', 'doing' or 'done'"
        err.status = 400
        throw(err)
    }
    const filterTodos = todos.filter(item => item.state === qState)
    
    if (filterTodos.length == 0) {
        const err = new Error(`Record with the \"${qState}\" state not found`)  // Record with that state not found
        err.status = 404
        throw(err)
    }
    else return jsonToCsv(filterTodos)
}


export function getTodoById (reqID) {
    const resTodo = getTodos().find( anItem => anItem.id === reqID )
    if (!resTodo) {
        const err = new Error(`Taks with ID ${reqID} not found`)
        err.status = 404
        throw(err)
    }
    return resTodo

}

export function putTodo(reqID, putTodoBody) {
    if (!putTodoBody.title || !putTodoBody.state ){
        const err = new Error('Title or status underfined')
        err.status = 400
        throw(err)
    }

    const todos = getTodos()
    const putTodoIdx = todos.findIndex(item => item.id === reqID)
    if (putTodoIdx === -1){
        const err = new Error(`Taks with ID ${reqID} not found`)
        err.status = 404
        throw(err)
    }
    Object.assign(todos[putTodoIdx], putTodoBody)
    return todos[putTodoIdx]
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