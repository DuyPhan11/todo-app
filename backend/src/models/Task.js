import mongoose from 'mongoose';

export const PRIORITY_VALUES = ['Low', 'Medium', 'High'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên công việc không được để trống'],
      trim: true,
      maxlength: [200, 'Tên công việc tối đa 200 ký tự'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Mô tả công việc tối đa 2000 ký tự'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    deadline: {
      type: Date,
      required: [true, 'Hạn hoàn thành không được để trống'],
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITY_VALUES,
        message: 'Mức độ ưu tiên phải là Low, Medium hoặc High',
      },
      default: 'Medium',
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

const Task = mongoose.model('Task', taskSchema);

export default Task;
