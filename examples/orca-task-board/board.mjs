import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';

const statuses = ['todo', 'doing', 'done'];

function validTitle(title) {
  return typeof title === 'string' && title.trim().length > 0 && Array.from(title.trim()).length <= 80;
}

export class BoardError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function openBoard(file) {
  let tasks = [];
  if (file) {
    let content;
    try {
      content = readFileSync(file, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (content !== undefined) {
      tasks = JSON.parse(content);
      if (!Array.isArray(tasks) || tasks.some(task => !task || typeof task.id !== 'string'
        || !/^[0-9a-f-]{36}$/.test(task.id) || !validTitle(task.title)
        || task.title !== task.title.trim() || !statuses.includes(task.status))
        || new Set(tasks.map(task => task.id)).size !== tasks.length) {
        throw new Error('invalid saved tasks');
      }
    }
  }
  function commit(next) {
    if (file) {
      const temporary = `${file}.tmp`;
      writeFileSync(temporary, JSON.stringify(next, null, 2) + '\n', { mode: 0o600 });
      renameSync(temporary, file);
    }
    tasks = next;
  }
  return {
    create(title) {
      if (!validTitle(title)) {
        throw new BoardError('title must be 1–80 characters after trimming');
      }
      const task = { id: randomUUID(), title: title.trim(), status: 'todo' };
      commit([...tasks, task]);
      return { ...task };
    },
    list(filter = 'all') {
      if (filter !== 'all' && !statuses.includes(filter)) throw new BoardError('unknown filter');
      return tasks.filter(task => filter === 'all' || task.status === filter).map(task => ({ ...task }));
    },
    transition(id, status) {
      if (!statuses.includes(status)) throw new BoardError('unknown status');
      const task = tasks.find(task => task.id === id);
      if (!task) throw new BoardError('task not found', 404);
      if (task.status === status) return { ...task };
      if (statuses.indexOf(status) !== statuses.indexOf(task.status) + 1) {
        throw new BoardError('invalid transition', 409);
      }
      const updated = { ...task, status };
      commit(tasks.map(task => task.id === id ? updated : task));
      return { ...updated };
    },
  };
}
