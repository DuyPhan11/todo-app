import mongoose from 'mongoose';
import Task, { PRIORITY_VALUES } from '../models/Task.js';

/**
 * Escape special characters for safe MongoDB RegExp search.
 * @param {string} value
 * @returns {string}
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validate incoming task payload for creation or update.
 * @param {Record<string, unknown>} body
 * @param {{ isUpdate?: boolean }} options
 * @returns {{ errors: string[], data: Record<string, unknown> }}
 */
export function validateTaskInput(body, { isUpdate = false } = {}) {
  const errors = [];
  const data = {};

  if (!isUpdate || body.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) {
      errors.push('Tên công việc không được để trống.');
    } else if (title.length > 200) {
      errors.push('Tên công việc tối đa 200 ký tự.');
    } else {
      data.title = title;
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push('Mô tả công việc phải là chuỗi ký tự.');
    } else {
      const description = body.description.trim();
      if (description.length > 2000) {
        errors.push('Mô tả công việc tối đa 2000 ký tự.');
      } else {
        data.description = description;
      }
    }
  } else if (!isUpdate) {
    data.description = '';
  }

  if (!isUpdate || body.deadline !== undefined) {
    const rawDeadline = body.deadline;
    if (!rawDeadline) {
      errors.push('Hạn hoàn thành không được để trống.');
    } else {
      const parsed = new Date(String(rawDeadline));
      if (Number.isNaN(parsed.getTime())) {
        errors.push('Hạn hoàn thành không đúng định dạng ngày giờ.');
      } else {
        data.deadline = parsed;
      }
    }
  }

  if (!isUpdate || body.priority !== undefined) {
    const priority = body.priority ?? 'Medium';
    if (!PRIORITY_VALUES.includes(priority)) {
      errors.push('Mức độ ưu tiên phải là Low, Medium hoặc High.');
    } else {
      data.priority = priority;
    }
  }

  if (isUpdate && body.isCompleted !== undefined) {
    if (typeof body.isCompleted !== 'boolean') {
      errors.push('Trạng thái hoàn thành phải là true hoặc false.');
    } else {
      data.isCompleted = body.isCompleted;
    }
  }

  return { errors, data };
}

/**
 * Compute aggregate task statistics across all tasks in the database.
 * @returns {Promise<{ total: number, completed: number, incomplete: number, overdue: number }>}
 */
export async function computeTaskStats() {
  const now = new Date();
  const [total, completed, incomplete, overdue] = await Promise.all([
    Task.countDocuments({}),
    Task.countDocuments({ isCompleted: true }),
    Task.countDocuments({ isCompleted: false }),
    Task.countDocuments({ isCompleted: false, deadline: { $lt: now } }),
  ]);

  return { total, completed, incomplete, overdue };
}

/**
 * Build MongoDB filter query from request query parameters.
 * @param {Record<string, unknown>} queryParams
 * @returns {Record<string, unknown>}
 */
export function buildTaskQuery(queryParams) {
  const { filter = 'all', priority, search } = queryParams;
  const query = {};
  const now = new Date();

  switch (filter) {
    case 'completed':
      query.isCompleted = true;
      break;
    case 'incomplete':
      query.isCompleted = false;
      break;
    case 'high':
      query.priority = 'High';
      break;
    case 'overdue':
      query.isCompleted = false;
      query.deadline = { $lt: now };
      break;
    case 'all':
    default:
      break;
  }

  if (priority && PRIORITY_VALUES.includes(String(priority))) {
    query.priority = String(priority);
  }

  if (typeof search === 'string' && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [{ title: regex }, { description: regex }];
  }

  return query;
}

export async function getTasks(req, res, next) {
  try {
    const query = buildTaskQuery(req.query);
    const [tasks, stats] = await Promise.all([
      Task.find(query).sort({ isCompleted: 1, deadline: 1, createdAt: -1 }),
      computeTaskStats(),
    ]);

    res.json({ tasks, stats });
  } catch (err) {
    next(err);
  }
}

export async function getTaskStats(_req, res, next) {
  try {
    const stats = await computeTaskStats();
    res.json({ stats });
  } catch (err) {
    next(err);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID công việc không hợp lệ.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy công việc.' });
    }

    res.json({ task });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const { errors, data } = validateTaskInput(req.body, { isUpdate: false });
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const task = await Task.create(data);
    const stats = await computeTaskStats();
    res.status(201).json({
      message: 'Thêm công việc thành công.',
      task,
      stats,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID công việc không hợp lệ.' });
    }

    const { errors, data } = validateTaskInput(req.body, { isUpdate: true });
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const task = await Task.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy công việc để cập nhật.' });
    }

    const stats = await computeTaskStats();
    res.json({
      message: 'Cập nhật công việc thành công.',
      task,
      stats,
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleTaskCompletion(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID công việc không hợp lệ.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy công việc.' });
    }

    task.isCompleted = !task.isCompleted;
    await task.save();

    const stats = await computeTaskStats();
    res.json({
      message: task.isCompleted
        ? 'Đã đánh dấu hoàn thành công việc.'
        : 'Đã chuyển công việc sang chưa hoàn thành.',
      task,
      stats,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID công việc không hợp lệ.' });
    }

    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy công việc để xóa.' });
    }

    const stats = await computeTaskStats();
    res.json({
      message: 'Đã xóa công việc khỏi hệ thống.',
      id,
      stats,
    });
  } catch (err) {
    next(err);
  }
}
