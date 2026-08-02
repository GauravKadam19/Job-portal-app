const mongoose = require("mongoose");
const {createHmac, randomBytes} = require("crypto");
const {createTokenForUser, validateToken} = require("../services/auth");

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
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
    profileImageURL: {
       type: String,
    },
    role: {
        type: String,
        enum: ['jobseeker', "admin"],
        default: "jobseeker"
    },

}, {timestamps: true});

userSchema.pre("save", function(next){
    const user=this;

    if(!user.isModified('password')) return next();

    const salt = randomBytes(16).toString("hex");
    const hashedPassword = createHmac("sha256", salt).update(user.password).digest("hex");

    this.salt = salt;
    this.password = hashedPassword;

    next();  //telling mongoose to save this in DB;
})

userSchema.static("matchPasswordAndGenerateToken", async function(email, password){
   const user = await this.findOne({email});
  

   if(!user) throw new Error("User Not Found");

   const salt = user.salt;
   const hashedPassword = user.password;

   console.log(user);

   const userProvidedPassword = createHmac("sha256", salt).update(password).digest("hex");

   console.log(`HashPassword: ${hashedPassword}`);
   console.log(`userProvidedPassword: ${userProvidedPassword}`);


   if(hashedPassword != userProvidedPassword) throw new Error("Incorrect Password");

   const token = createTokenForUser(user);
   return token;


})

const User = mongoose.model('user', userSchema);

module.exports = User;

