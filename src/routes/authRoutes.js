import express from 'express';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
const router= express.Router();

const generateToken = (userId) => {
return jwt.sign({userId},process.env.JWT_SECRET,{expiresIn:"1d"})
}


router.post("/register",async(req,res)=>{
    try{
        const {username, email, password} = req.body;

        if(!username || !email || !password){
            return res.status(400).json({message:"Please fill all the fields"});
        }

        if(password.length < 6){
            return res.status(400).json({message:"Password must be at least 6 characters long"});
        }

        if(username.length<3){
            return res.status(400).json({message:"Username must be at least 3 characters long"});
        }

        // check if user already exists  // its much better tu find using email and username differently and give error

        const existingUser=await User.findOne({$or:[{email},{username}]})
        if(existingUser){
            return res.status(400).json({message:"User already exists with this email or username"});
        }

        // get random profile image
        const profileImage=`http://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

        // create new User
        const user=new User({
            username,
            email,
            password,
            profileImage
        });


        await user.save();

        // generate JWT token
        const token=generateToken(user._id);

        res.status(201).json({
            token,
            user:{
                _id:user._id,
                username:user.username,
                email:user.email,
                profileImage:user.profileImage
            }
        })

       
       
    }catch(error){
console.error("Error in registration:", error);
        res.status(500).json({message:"Internal server error"});
    }
});



router.post("/login",async(req,res)=>{
try {
   
    const {email, password} = req.body;

    if(!email || !password){
        return res.status(400).json({message:"Please fill all the fields"});
    }

    // check if user exists
    const user=await User.findOne({email});
    if(!user) return res.status(400).json({message:"User does not exist with this email"});

    // check if password is correct
    const isPasswordCorrect=await user.comparePassword(password);
    if(!isPasswordCorrect) return res.status(400).json({message:"Incorrect password"});

    // generate JWT token
    const token=generateToken(user._id);

    res.status(200).json({
        token,
        user:{
            _id:user._id,
            username:user.username,
            email:user.email,
            profileImage:user.profileImage
        }
    })

} catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({message:"Internal server error"});
}

});


export default router