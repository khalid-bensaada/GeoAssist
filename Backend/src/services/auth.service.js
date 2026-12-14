const User = require("../models/User") ;
const { signToken } = require("../utils/jwt");

const INVALID_MESSAGE = "Invalid email or password"

function createError(){
    const error = new Error(INVALID_MESSAGE);
    error.statusCode = 401;
    return error
}

async function login(email, password){

    const Email = email.trim().toLowerCase();

    const user = await User.findOne({ email : Email}).select("+password");

    if(!user) {

        throw createError();
    }

    const isMatch = await user.comparePassword(password);

    if(!isMatch){
        throw createError();
    }

    const token = signToken(user);

    const sefeUser = user.toObject();

    delete sefeUser.password;

    return {token , user: sefeUser};
}


module.exports = { login };
