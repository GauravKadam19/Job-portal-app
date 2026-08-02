const JWT = require("jsonwebtoken");

const secret = "Gaurav@1234";


function createTokenForUser(user) {// jwt.sign(payload, secret)
   
    const payload = {
        _id: user._id,
        email: user.email,
        role: user.role
    }

    const token = JWT.sign(payload, secret);

    return token;
}

function validateToken(token) {
    const payload = JWT.verify(token, secret);
    return payload;
}

function createTokenForEmp(emp) {
    const payload = {
        _id: emp._id,
        email: emp.workEmail,
        role: emp.role
    }

    const token = JWT.sign(payload, secret);
    console.log("----------------------");

    console.log(token);
    return token;
}

module.exports = {
    createTokenForUser,
    validateToken,
    createTokenForEmp
}