const { Router } = require("express");

const User = require("../models/user");

const router = Router();

const { handleUserSignin,
        handleUserSignup,
        handleGetAllJobs,
        handleShowJobUser,
        handleFilterJobs,
        handleSearchJobs,
        handleGetApplyForm,
        handleApplyToJob,
        handleGetMyApplication } = require("../controllers/user");

router.get("/signin", (req, res)=> {   // user/signin
    return res.render("signin.ejs");
});

router.post("/signin", handleUserSignin);  // user/signin

router.get("/signup", (req, res)=> {
    return res.render("signup.ejs");  // user/signup
});


router.post("/signup", handleUserSignup); // user/signup

router.get("/show-job/:id", handleShowJobUser); // user/show-job/:id

router.get("/filter-jobs", handleFilterJobs); // user/filter-jobs

router.get("/search-job", handleSearchJobs); // user/search-job

router.get("/jobs/:id/apply",  handleGetApplyForm); // user/jobs/:id/apply

router.post("/jobs/:id/apply", handleApplyToJob);  // user/jobs/:id/apply

router.get("/my-applications", handleGetMyApplication); // user/my-applications


module.exports = router;