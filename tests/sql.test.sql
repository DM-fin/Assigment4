INSERT INTO todoitems (id, title, description, state, dueDate, createdAt, updatedAt) 
VALUES ('15a89044-1024-490a-a9d2-b9face807f10', 
'Test Task', 'This is a test task', 'todo', '2023-10-01', '2023-10-01', '2023-10-01')

commit

SHOW PROCESSLIST;

kill 4848


select * from todoitems;

SELECT id, title, description, state, dueDate, createdAt, updatedAt as modifiedAt FROM todoitems

DESCRIBE todoitems;

select * from auth;

insert into todoitems (id) values ('1')
