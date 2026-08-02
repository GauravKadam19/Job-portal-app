const mongoose = require("mongoose");

const jobSchema = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    company: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    jobType: {
        type: String,
        required: true,
        enum: ['full-time', 'part-time', 'internship']
    },
    skillsRequired: {
        type: String,
        required: true
    },
    minCTC: {
        type: Number,
        required: true
    },
    maxCTC: {
        type: Number,
        required: true
    },
    experienceRequired: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['open', 'closed'],
        default: 'open'
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'employer',
        required: true

    }


}, { timestamps: true });

const job = mongoose.model('job', jobSchema);
module.exports = job;