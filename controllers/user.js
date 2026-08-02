const User = require("../models/user");

const Job = require("../models/job");

const Application = require("../models/application");

const Employer = require("../models/emp");

async function handleUserSignup(req, res) {
    const { name, email, password, role} = req.body;

    const existingUser = await User.findOne({ email });
    const existingEmployer = await Employer.findOne({ workEmail: email });

    if (existingUser || existingEmployer) {
        return res.status(400).send("This email is already registered. Each email can only be used for one account type.");
    }

    await User.create({
        name,
        email,
        password,
        role
    });

    return res.redirect("/");
}

async function handleUserSignin(req, res) {
    const {email, password} = req.body;
       
    try{
        const token = await User.matchPasswordAndGenerateToken(email, password);
        console.log(`token: ${token}`);

        return res.cookie('token', token).redirect("/");
    
    }
    catch(err) {
        return res.render("signin", {
            error: "Incorrect Email or Password"
        })
    }
    
}

async function handleGetAllJobs(req, res) {
    const { jobType, location, minExperience, minCTC } = req.query;

    let filter = { status: 'open' };

    if (jobType) {
        
        filter.jobType = Array.isArray(jobType) ? { $in: jobType } : jobType;
    }

    if (location) {
        filter.location = { $regex: location, $options: 'i' };
    }

    if (minExperience) {
        filter.experienceRequired = { $gte: minExperience };
    }

    if (minCTC) {
        filter.minCTC = { $gte: Number(minCTC) };
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    res.render('jobs', { jobs, jobType, location, minExperience, minCTC });
};

async function handleShowJobUser(req, res) {
    const jobId = req.params.id;

    const job = await Job.findById(jobId);

    if(!job) return res.status(404).end("Job not foune");

    return res.render("showJobUser.ejs", {job, user:req.user});
}

async function handleFilterJobs(req, res) {
    const {jobType, location, minExperience, minCTC} = req.query;

    const filter = {status: 'open'};

    if (jobType) {
        filter.jobType = Array.isArray(jobType) ? { $in: jobType } : jobType;
    }

     if (location) {
        filter.location = { $regex: location, $options: 'i' };
    }

    
    if (minExperience) {
        filter.experienceRequired = { $gte: minExperience };
    }

    if (minCTC) {
        filter.minCTC = { $gte: Number(minCTC) };
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    return res.render("filterJob.ejs", {
        jobs,
        jobType,
        location,
        minExperience,
        minCTC,
        user: req.user
    });
}

async function handleSearchJobs(req, res) {
    console.log("search is working");
    const { search } = req.query;
    console.log(search);

    let filter = { status: 'open' };

    if (search) {
        filter.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { company: { $regex: search, $options: 'i' } },
            { location: { $regex: search, $options: 'i' } },
            { skillsRequired: { $regex: search, $options: 'i' } },
            { jobType: { $regex: search, $options: 'i' } }
        ];
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    return res.render("filterJob.ejs", { jobs, search, user: req.user });
}




async function handleGetApplyForm(req, res) {

    if (!req.user) {
        return res.redirect('/user/signin');
    }
    const jobId = req.params.id;
    const job = await Job.findById(jobId);

    if (!job) return res.status(404).send("Job not found");
    if (job.status !== 'open') return res.status(400).send("This job is no longer accepting applications");

    return res.render("applyJob.ejs", { job, user: req.user });
}

async function handleApplyToJob(req, res) {
    if (!req.user) {
        return res.redirect('/user/signin');
    }

    const jobId = req.params.id;
    const { resumeLink, coverLetter } = req.body;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).send("Job not found");

 
    const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (existing) {
        return res.redirect("/user/my-applications");
        return res.status(400).send("You have already applied to this job");
        
    }

    await Application.create({
        job: jobId,
        applicant: req.user._id,
        resumeLink,
        coverLetter
    });

    return res.redirect("/user/my-applications");
}


async function handleGetMyApplication(req, res) {
    if(!req.user) return res.redirect("/user/signin");

    const userId =  req.user._id;

    const appliedJobs = await Application.find({applicant: userId}).populate('job').sort({ createdAt: -1 });

    return res.render("myApplication", { appliedJobs, user: req.user });


}


async function handleGetUserProfile(req, res) {
    if (!req.user) return res.redirect("/user/signin");

    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).send("User not found");

    return res.render("userProfile.ejs", { user });
}

async function handleUpdateUserProfile(req, res) {
    if (!req.user) return res.redirect("/user/signin");

    const userId = req.user._id;

    const { name, email, phone } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).send("User not found");

    user.name = name;
    user.email = email;
    user.phone = phone;

    await user.save();

    return res.redirect("/user/profile");
}








module.exports = {
    handleUserSignup,
    handleUserSignin,
    handleGetAllJobs,
    handleShowJobUser,
    handleFilterJobs,
    handleSearchJobs,
    handleGetApplyForm,
    handleApplyToJob,
    handleGetMyApplication,
    handleGetUserProfile
}