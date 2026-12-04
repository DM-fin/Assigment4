import { v4 as uuidv4 } from 'uuid'

const curDate = new Date(Date.now()).toLocaleString('en-FI')

const todos = [
    {
      "id": uuidv4(),
      "title": "Title of the task",
      "description": "Description of the ask",
      "state": "todo",
      "dueDate": curDate,
      "createdAt": curDate,
      "modifiedAt": curDate
    }
]

export const getTodos = () => {return todos}

