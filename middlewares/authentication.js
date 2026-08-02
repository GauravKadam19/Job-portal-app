const {validateToken} = require("../services/auth");

function checkForAuthenticationCookie(cookieName) {
    return (req, res, next) => {
        const tokenCookieValue = req.cookies[cookieName];

        if(!tokenCookieValue) return next();

        try{
            const userPayload = validateToken(tokenCookieValue);
            console.log(userPayload);
            req.user = userPayload;  //adding key value pair in req object
            
        }
        catch(err) {

        };

        return next();
    }
}

module.exports = {
    checkForAuthenticationCookie,
}