const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vehicle name is required'],
      trim: true
    },
    type: {
      type: String,
      enum: ['Bike', 'Car'],
      required: [true, 'Vehicle type must be Bike or Car']
    },
    daily_rate: {
      type: Number,
      required: [true, 'Daily rate is required'],
      validate: {
        validator: (value) => typeof value === 'number' && value > 0,
        message: 'Daily rate must be greater than 0'
      }
    },
    available: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
