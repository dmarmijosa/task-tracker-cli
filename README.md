# Task Tracker CLI

This is a CLI project developed in NestJS to manage tasks from the command line.

## 📌 Features
✔ Add tasks

✔ Update tasks

✔ Delete tasks

✔ Mark tasks as:
- 🟡 Pending (`todo`)
- 🔵 In progress (`in-progress`)
- ✅ Completed (`done`)

✔ Save tasks to a JSON file

## 🛠️ Installation and Use

1. Clona el repositorio:

   ```bash
   git clone https://github.com/dmarmijosa/task-tracker-cli.git
   cd task-tracker-cli
   ```
2. Install the dependencies:
    ```
    npm ci
    ``` 
3. Compile the project:

    ```
    npm run build
    ``` 
4. Run the available commands:
    
    # add task
    ```
    node dist/main add "new task"
    ```
    # update task
    ```
    node dist/main update 1 "New description"
    ```
    # Delete task
    ```
    node dist/main delete 1
    ```

    # Mark task as in progress
    ```
    node dist/main mark-in-progress 1
    ```

    # Mark task as in done
    ```
    node dist/main mark-done 1
    ```

    # List all tasks
    ```
    node dist/main list
    ```

    # List task by states
    ```
    node dist/main list done
    node dist/main list todo
    node dist/main list in-progress
    ```


## Local storage and checks

The CLI does not start an HTTP server. It reads and writes `task.json` in the
current working directory. Commands report invalid input or missing tasks on
stderr and exit with a nonzero status. Use `node dist/main --help` for usage.

```bash
npm run build
npm test -- --runInBand
npm run test:e2e -- --runInBand
```

The end-to-end suite runs the compiled CLI against temporary directories, not
your own task file.

## 🌐 Project URL
https://roadmap.sh/projects/task-tracker
