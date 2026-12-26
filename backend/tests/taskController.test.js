import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildTaskQuery, validateTaskInput } from '../src/controllers/taskController.js';

describe('validateTaskInput', () => {
  it('accepts valid task creation payload', () => {
    const { errors, data } = validateTaskInput({
      title: '  Hoàn thành báo cáo  ',
      description: '  Chi tiết công việc  ',
      deadline: '2026-12-30T17:00:00.000Z',
      priority: 'High',
    });

    assert.equal(errors.length, 0);
    assert.equal(data.title, 'Hoàn thành báo cáo');
    assert.equal(data.description, 'Chi tiết công việc');
    assert.equal(data.priority, 'High');
    assert.ok(data.deadline instanceof Date);
  });

  it('rejects empty title, invalid deadline, and invalid priority', () => {
    const { errors } = validateTaskInput({
      title: '   ',
      deadline: 'not-a-date',
      priority: 'Urgent',
    });

    assert.equal(errors.length, 3);
  });

  it('allows partial update payload', () => {
    const { errors, data } = validateTaskInput(
      {
        title: 'Tên mới',
        isCompleted: true,
      },
      { isUpdate: true }
    );

    assert.equal(errors.length, 0);
    assert.equal(data.title, 'Tên mới');
    assert.equal(data.isCompleted, true);
    assert.equal(data.deadline, undefined);
  });
});

describe('buildTaskQuery', () => {
  it('builds query for completed filter', () => {
    const query = buildTaskQuery({ filter: 'completed' });
    assert.deepEqual(query, { isCompleted: true });
  });

  it('builds query for incomplete filter', () => {
    const query = buildTaskQuery({ filter: 'incomplete' });
    assert.deepEqual(query, { isCompleted: false });
  });

  it('builds query for high priority filter', () => {
    const query = buildTaskQuery({ filter: 'high' });
    assert.deepEqual(query, { priority: 'High' });
  });

  it('builds query for overdue filter', () => {
    const query = buildTaskQuery({ filter: 'overdue' });
    assert.equal(query.isCompleted, false);
    assert.ok(query.deadline.$lt instanceof Date);
  });

  it('builds query with regex search safely', () => {
    const query = buildTaskQuery({ filter: 'all', search: 'React (v19)' });
    assert.equal(query.$or.length, 2);
    assert.ok(query.$or[0].title instanceof RegExp);
  });
});
