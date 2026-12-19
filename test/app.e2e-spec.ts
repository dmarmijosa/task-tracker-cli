import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const entryPoint = resolve(__dirname, '../dist/main.js');

describe('Compiled task tracker CLI', () => {
  let workingDirectory: string;

  beforeEach(() => {
    workingDirectory = mkdtempSync(join(tmpdir(), 'task-tracker-test-'));
  });

  afterEach(() => {
    rmSync(workingDirectory, { recursive: true, force: true });
  });

  function run(...args: string[]) {
    const result = spawnSync(process.execPath, [entryPoint, ...args], {
      cwd: workingDirectory,
      encoding: 'utf8',
      timeout: 5000,
    });
    if (result.error) throw result.error;
    return result;
  }

  it('prints usage without starting a server', () => {
    expect(run('--help')).toMatchObject({
      status: 0,
      stdout: expect.stringContaining('Usage:'),
      stderr: '',
    });
  });

  it('persists changes across independent commands', () => {
    expect(run('add', 'Initial task')).toMatchObject({ status: 0 });
    expect(run('update', '1', 'Revised task')).toMatchObject({ status: 0 });
    expect(run('mark-in-progress', '1')).toMatchObject({ status: 0 });
    expect(run('list', 'in-progress').stdout).toContain('Revised task');
    expect(run('mark-done', '1')).toMatchObject({ status: 0 });
    expect(run('list', 'done').stdout).toContain('Revised task');
    expect(run('delete', '1').stdout).toBe(
      'Task with ID 1 deleted successfully.\n',
    );
    expect(readFileSync(join(workingDirectory, 'task.json'), 'utf8')).toBe(
      '[]',
    );
  });

  it.each([
    [['add', '   '], 'description is required'],
    [['mark-done', '1e2'], 'positive integer'],
    [['update', '999', 'Missing'], 'not found'],
    [['list', 'invalid'], 'Invalid list type'],
    [['not-a-command'], 'Command not found'],
  ])('returns nonzero for %j', (args, expectedError) => {
    expect(run(...args)).toMatchObject({
      status: 1,
      stdout: '',
      stderr: expect.stringContaining(expectedError),
    });
  });
});
