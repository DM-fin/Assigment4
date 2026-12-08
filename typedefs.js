export const typeDefs = `

    """
    Authentication payload returned after a successful login containing JWT details.
    """
    type LoginResponse {
        "The username used for login"
        username: String!
        "The JSON Web Token (JWT) used to authorize subsequent requests"
        access_token: String!
        "The type of token issued (e.g., Bearer)"
        token_type: String!
        "The duration or timestamp indicating when the access token expires"
        expires_in: String!
    }

    """
    Root query operations for retrieving todo items.
    """
    type Query {
        "Retrieves a list of all available todo items"
        getAllTodo: [Todo]!
        "Retrieves a single todo item by its unique ID"
        getTodoById("The unique ID of the todo item" id: ID!): Todo!
        "Retrieves all todo items matching a specific workflow state"
        getTodoByState("The status used to filter todo items" state: TodoState!): [Todo!]!
        "Exports all todo items matching a specific state as a CSV-formatted string"
        getTodoByStateCSV("The status used to filter todo items for CSV export" state: TodoState!): String!
    }

    """
    Root mutation operations for authentication and modifying todo items.
    """
    type Mutation {
        "Authenticates a user with credentials and returns a JWT payload"
        login("The user's login username" username: String!, "The user's password" password: String!): LoginResponse!
        
        "Creates a new todo item"
        CreateTodo("Input object containing the details of the new todo item" task: NewTodo!): Todo!
        
        "Updates an existing todo item by its ID"
        UpdateTodo("The unique ID of the todo item to update" id: ID!, "Updated fields for the todo item" task: NewTodo!): Todo!
        
        "Deletes a single todo item by its ID and returns a confirmation message"
        DeleteTodoById("The unique ID of the todo item to delete" id: ID!): String!
        
        "Deletes all todo items and returns a confirmation message"
        DeleteAllTodo: String!
    }

    """
    Represents a single task or to-do item.
    """
    type Todo {
       "Unique identifier for the todo item"
       id: ID!
       
       "Short summary or title of the task"
       title: String!
       
       "Detailed explanation or notes for the task"
       description: String
       
       "Current workflow progress state of the task"
       state: TodoState!
       
       "Target completion date for the task in format YYYY-MM-DD HH:MM:SS"
       dueDate: String
       
       "Timestamp indicating when the task was created"
       createdAt: String
       
       "Timestamp indicating when the task was last updated"
       modifiedAt: String
    }

    """
    Input payload used when creating or updating a todo item.
    """
    input NewTodo {
       "Short summary or title of the task"
       title: String!
       
       "Detailed explanation or notes for the task"
       description: String
       
       "Initial or updated workflow state of the task. Allowed values are 'todo'(default), 'doing', or 'done'. "
       state: TodoState! = todo
       
       "Target completion date for the task into format YYYY-MM-DD HH:MM:SS. If not provided, it will be set to null."
       dueDate: String
    }

    """
    Allowed workflow states for a todo item.
    """
    enum TodoState {
        "Task has not been started yet"
        todo
        "Task is currently in progress"
        doing
        "Task has been completed"
        done
    }

`
