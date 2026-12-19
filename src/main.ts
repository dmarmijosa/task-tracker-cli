import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TaskService } from './task/task.service';
import { TaskStatus } from './task/interfaces/task.interface';

const usage =
  'Usage: add <description> | update <id> <description> | delete <id> | mark-done <id> | mark-in-progress <id> | list [todo|in-progress|done]';

function parseTaskId(value: string | undefined): number {
  const taskId = Number(value);
  if (!value || !/^[1-9][0-9]*$/.test(value) || !Number.isSafeInteger(taskId)) {
    throw new Error('The task ID must be a positive integer.');
  }
  return taskId;
}

function parseDescription(value: string | undefined): string {
  const description = value?.trim();
  if (!description) throw new Error('The description is required.');
  return description;
}

function runCommand(taskService: TaskService, args: string[]): void {
  const [command, firstArgument, secondArgument] = args;
  switch (command) {
    case 'add': {
      const task = taskService.addTask(parseDescription(firstArgument));
      console.log(`Task added successfully (ID: ${task.id})`);
      return;
    }
    case 'update': {
      const taskId = parseTaskId(firstArgument);
      const task = taskService.updateTask(
        taskId,
        parseDescription(secondArgument),
      );
      if (!task) throw new Error(`Task with ID ${taskId} not found.`);
      console.log(`Task updated (ID: ${task.id})`);
      return;
    }
    case 'mark-done':
    case 'mark-in-progress': {
      const taskId = parseTaskId(firstArgument);
      const status: TaskStatus =
        command === 'mark-done' ? 'done' : 'in-progress';
      if (!taskService.mark(taskId, status)) {
        throw new Error(`Task with ID ${taskId} not found.`);
      }
      console.log(
        status === 'done' ? 'Marked as done' : 'Marked as in progress',
      );
      return;
    }
    case 'list':
      if (firstArgument === undefined) {
        taskService.listAll();
      } else if (
        firstArgument === 'todo' ||
        firstArgument === 'in-progress' ||
        firstArgument === 'done'
      ) {
        taskService.list(firstArgument);
      } else {
        throw new Error(
          'Invalid list type. Use: list todo, list done, list in-progress',
        );
      }
      return;
    case 'delete': {
      const taskId = parseTaskId(firstArgument);
      if (!taskService.deleteTask(taskId)) {
        throw new Error(`Task with ID ${taskId} not found.`);
      }
      console.log(`Task with ID ${taskId} deleted successfully.`);
      return;
    }
    default:
      throw new Error(`Command not found. ${usage}`);
  }
}

async function bootstrap(args: string[]): Promise<void> {
  if (!args.length || args[0] === '--help' || args[0] === '-h') {
    console.log(usage);
    return;
  }
  const context = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
    abortOnError: false,
  });
  try {
    runCommand(context.get(TaskService), args);
  } finally {
    await context.close();
  }
}

void bootstrap(process.argv.slice(2)).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
