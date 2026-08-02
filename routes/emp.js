const {Router} = require("express");

const router = Router();

const { handleEmpSignup,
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
        handleToggleJobStatus} = require("../controllers/emp");


router.get("/signup", (req, res)=> {   // emp/signup
    return res.render("empSignup.ejs");
});

router.post("/signup", handleEmpSignup);  // emp/signup

router.get("/signin", (req, res)=> {     // emp/signin
    return res.render("empSignin.ejs");
})

router.post("/signin", handleEmpSignin);

router.get("/dashboard", handleGetMyJobs)  // emp/dashboard

router.post("/post-job", handlePostingJob); //emp/post-job

router.get("/dashboard/edit-job/:id", handleGetEditJob); // emp/dashboard/edit-job/:id

router.post("/dashboard/edit-job/:id", handleEditJob); // emp/dashboard/edit-job/:id

router.get("/dashboard/show-job/:id", handleShowJob);   // emp/dashboard/show-job/:id

router.post("/dashboard/delete-job/:id", handleDeleteJob);  // emp/dashboard/delete-job/:id
    
router.get("/dashboard/profile", handleGetProfile);

router.post("/dashboard/profile", handleUpdateProfile);

router.get("/dashboard/job/:id/applicants", handleGetApplicants);

router.post("/applications/:appId/status", handleUpdateApplicationStatus);

router.post("/dashboard/toggle-status/:id", handleToggleJobStatus);




    


 



module.exports = router;