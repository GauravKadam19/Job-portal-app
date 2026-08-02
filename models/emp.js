const mongoose = require("mongoose");
const {createHmac, randomBytes} = require("crypto");
const {createTokenForEmp, validateToken} = require("../services/auth");

const employerSchema = mongoose.Schema({
    fullName:{
        type: String,
        required: true
    },
    workEmail:{
        type: String,
        required: true,
        unique: true

    },
    salt: {
        type: String
    },
    password: {
        type: String,
        required: true
    },
    role:{
        type: String,
        enum: ['employer', 'admin'],
        default: 'employer'
    },

    companyDetails: {
        companyName: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: ['company', 'consultancy']
        },
        city: {
            type: String,
            required: true
        },
        // website: {
        //     type: String
        // }
    },
}, {timestamps:true});


employerSchema.pre('save', async function(next) {
    const emp = this;

    if(!emp.isModified('password')) return next();

    const salt = randomBytes(16).toString("hex");
    const hashedPassword = createHmac("sha256", salt).update(emp.password).digest("hex");

    this.salt = salt;
    this.password = hashedPassword;

    next();
})

employerSchema.static('matchPasswordAndGenerateToken', async function(workEmail, password) {
    const emp = await this.findOne({workEmail});

    if(!emp) throw new Error("No such Employer Exists");

    const salt = emp.salt;
    const hashedPassword = emp.password;

    console.log(emp);

    const empProvidedHash = createHmac('sha256', salt).update(password).digest('hex');


    if(empProvidedHash != hashedPassword) throw new Error("Inavlid Password");

    const token = createTokenForEmp(emp);
    return token; 
})

const Employer = mongoose.model("employer", employerSchema);



module.exports = Employer;