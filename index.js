require('dotenv').config();

const express = require("express");
const app = express();

const cookieParser = require("cookie-parser");

const mongoose = require("mongoose");

const path = require("path");

// const PORT = 8000;

mongoose
.connect(process.env.MONGO_URI)
.then(()=>console.log("MongoDB Connected"));


//models
const Job = require("./models/job.js");

// console.log("Mongo URI:", process.env.MONGO_URI);


app.use(express.static(path.resolve("./public")));
app.use(express.urlencoded({extended: true}));
app.use(express.json({extended:true}));
app.use(cookieParser());

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));


const { checkForAuthenticationCookie } = require("./middlewares/authentication.js");

app.use(checkForAuthenticationCookie("token"));

//routes
const userRoute = require("./routes/user.js");
const empRoute = require("./routes/emp.js");



app.use("/user", userRoute);

app.use("/emp", empRoute);


app.get("/logout", (req, res)=> {
    res.clearCookie("token").redirect("/");
})

app.get("/", async (req, res) => {
    const jobs = await Job.find({ status: 'open' })
        .sort({ createdAt: -1 })
        .limit(6);

    res.render("home.ejs", { user: req.user, jobs});
});

app.listen(process.env.PORT, ()=> console.log(`Server started at `));







