import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    require: true,
    minlength: 6,
  },
  profileImage: {
    type: String,
    default: "",
    // default:"https://www.gravatar.com/avatar/"
  },
},{timeseries: true});

// hash the password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next(); // if password is not modified, skip hashing
  
  // if password is modified, hash it
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// compare password function
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};


const User = mongoose.model("User", userSchema); // convention

export default User; // export the model
