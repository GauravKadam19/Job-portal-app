const Employer = require("../models/emp");
const Job = require("../models/job");
const Application = require("../models/application");
const User = require("../models/user");

async function handleEmpSignup(req, res) {
    const { fullName, workEmail, password, companyDetails } = req.body;
    const { companyName, type, city } = companyDetails || {};


    const existingUser = await User.findOne({ email: workEmail });
    const existingEmployer = await Employer.findOne({ workEmail });

    if (existingUser || existingEmployer) {
        return res.status(400).send("This email is already registered. Each email can only be used for one account type.");
    }

    await Employer.create({
        fullName,
        workEmail,
        password,
        companyDetails: {
            companyName,
            type,
            city
        }

    });

    return res.redirect("/");
}

async function handleEmpSignin(req, res) {
    const { workEmail, password } = req.body;

    try {
        const token = await Employer.matchPasswordAndGenerateToken(workEmail, password);
        console.log(`token ${token}`);


        return res.cookie('token', token).redirect(`/emp/dashboard`);
    }
    catch (err) {
        return res.end(err.message);
    }
}




async function handleGetMyJobs(req, res) {
    const jobs = await Job.find({postedBy: req.user._id}).sort({createdAt: -1});
    console.log(jobs);
    return res.render("empDashboard.ejs", {user: req.user, jobs});
}



async function handlePostingJob(req, res) {
    const { title,
        description,
        location,
        jobType,
        skillsRequired,
        minCTC,
        maxCTC,
        experienceRequired } = req.body;

    const emp = await Employer.findById(req.user._id).select('companyDetails.companyName');

    await Job.create({
        title,
        description,
        company: emp.companyDetails.companyName,
        location,
        jobType,
        skillsRequired,
        minCTC,
        maxCTC,
        experienceRequired,
        postedBy: req.user._id
    });

    return res.redirect("/emp/dashboard");
    
}

async function handleGetEditJob(req, res) {
    const jobId = req.params.id;

    const job = await Job.findById(jobId);

    if (!job) {
        return res.status(404).send('Job not found');
    }

   
    if (job.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).send('Access denied — not your job posting');
    }

    res.render('editJob.ejs', { job });
};

async function handleEditJob(req, res) {
    const jobId = req.params.id;

    const job = await Job.findById(jobId);

    const {
        title,
        description,
        location,
        jobType,
        skillsRequired,
        minCTC,
        maxCTC,
        experienceRequired


    } = req.body;

    if (job.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).send("Access denied");
    }

    if(!job) {
        return res.status(404).send("Job not Found");
    }

    job.title = title;
    job.description = description;
    job.location = location;
    job.jobType = jobType;
    job.skillsRequired = skillsRequired;
    job.minCTC = minCTC;
    job.maxCTC = maxCTC;
    job.experienceRequired = experienceRequired;

    await job.save();

    res.redirect('/emp/dashboard');




}

async function handleShowJob(req, res) {
   const jobId = req.params.id;
   
   const job = await Job.findById(jobId);

   if (!job) return res.status(404).send("Job not found");

   if (job.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).send("Access denied");
   }


   return res.render("showJob.ejs", {job});


}

async function handleDeleteJob(req, res) {
    const jobId = req.params.id;

    const job = await Job.findById(jobId);

    if (!job) return res.status(404).send("Job not found");

    if (job.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).send("Access denied");
    }

    await Job.findByIdAndDelete(jobId);

    return res.redirect("/emp/dashboard");

    
}

async function handleGetProfile(req, res) {
    const emp = await Employer.findById(req.user._id);

    if(!emp) return res.status(404).send("Employer Not found");

    return res.render("empProfile.ejs", {emp});
}

async function handleUpdateProfile(req, res) {
    const employerId = req.user._id;

    const { fullName, workEmail, companyName, type, city } = req.body;

    const employer = await Employer.findById(employerId);
    if (!employer) return res.status(404).send("Employer not found");

    employer.fullName = fullName;
    employer.workEmail = workEmail;
    employer.companyDetails.companyName = companyName;
    employer.companyDetails.type = type;
    employer.companyDetails.city = city;

    await employer.save();

    return res.redirect("/emp/dashboard/profile");
} 


async function handleGetApplicants(req, res) {
    if (!req.user) return res.redirect("/emp/signin");

    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).send("Job not found");

    if (job.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).send("Access denied");
    }

    const applications = await Application.find({ job: jobId })
        .populate('applicant')
        .sort({ createdAt: -1 });

    return res.render("applicants.ejs", { job, applications, user: req.user });
}

async function handleUpdateApplicationStatus(req, res) {
    if (!req.user) return res.redirect("/emp/signin");

    const appId = req.params.appId;
    const { status } = req.body;

    const application = await Application.findById(appId).populate('job');
    if (!application) return res.status(404).send("Application not found");

    // Ownership check — is this employer's own job?
    if (application.job.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).send("Access denied");
    }

    application.status = status;
    await application.save();

    return res.redirect(`/emp/dashboard/job/${application.job._id}/applicants`);
}

async function handleToggleJobStatus(req, res) {
    if (!req.user) return res.redirect("/emp/signin");

    const jobId = req.params.id;
    const job = await Job.findById(jobId);

    if (!job) return res.status(404).send("Job not found");

    if (job.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).send("Access denied");
    }

    // Flip status
    job.status = job.status === 'open' ? 'closed' : 'open';
    await job.save();

    return res.redirect("/emp/dashboard");
}







module.exports = {
    
    handleEmpSignup,
    handleEmpSignin,
    handleGetMyJobs,
    handlePostingJob,
    handleGetEditJob,
    handleEditJob,
    handleShowJob,
    handleDeleteJob,
    handleGetProfile,
    handleUpdateProfile,
    handleGetApplicants,
    handleUpdateApplicationStatus,
    handleToggleJobStatus
    
}