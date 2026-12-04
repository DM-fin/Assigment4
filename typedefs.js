export const typeDefs = `

    """
    Authentication payload returned after a successful login containing jwt
    """
    type LoginResponse {
        "The username used for login"
        username: String!
        access_token: String!
        token_type: String!
        expires_in: String!
    }

    type Query {
        getAllTodo: [Todo]!
        getTodoById(id: ID!): Todo!
        getTodoByState(state: TodoState!): [Todo!]!
        getTodoByStateCSV(state: TodoState!): String!
    }

    type Mutation {
        login(username: String!, password: String!): LoginResponse!
        CreateTodo(task: NewTodo!): Todo!
        UpdateTodo(id: ID!, task: NewTodo!): Todo!
        DeleteTodoById(id: ID!): String!
        DeleteAllTodo: String!
    }

    type Todo {
       id: ID!
       title: String!
       description: String
       state: TodoState!
       dueDate: String
       createdAt: String
       modifiedAt: String
    }
    input NewTodo {
       title: String!
       description: String
       state: TodoState!
       dueDate: String
    }

    enum TodoState {
        todo
        doing
        done
    }

`