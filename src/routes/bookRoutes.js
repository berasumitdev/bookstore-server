import express from "express";
import cloudinary from "../lib/cloudinary.js";
import Book from "../models/Book.js";
const router = express.Router();
import protectedRoute from "../middleware/auth.middleware.js";

router.post("/", protectedRoute, async (req, res) => {
  try {
    const { title, caption, rating, image } = req.body;
    if (!title || !caption || !rating || !image) {
      return res.status(400).json({ message: "Please fill all the fields" });
    }

    // upload the image to cloudinary
    const uploadResponse = await cloudinary.uploader.upload(image);
    const imageUrl = uploadResponse.secure_url;
    // save to the db
    const newBook = Book({
      title,
      caption,
      rating,
      image: imageUrl,
      user: req.user._id,
    });

    await newBook.save();
    res.status(201).json(newBook);
  } catch (error) {
    console.error("Error creating book", error);
    res.status(500).json({ message: error.message });
  }
});

// frontend -- /api/books?page=1&limit=5
// get first page with 5 book
// pagination => infinite loading

router.get("/", protectedRoute, async (req, res) => {
  try {
    const page = req.query.page || 1;
    const limit = req.query.limit || 5;

    const skip = (page - 1) * limit; // page 2 skip 5 , page 3 skip 10

    const books = await Book.find()
      .sort({ createdAt: -1 }) // descending order
      .skip(skip)
      .limit(limit)
      .populate("user", "username profileImage"); // For each Book, go to the user field (which likely stores a reference like an ObjectId to the User model), and replace it with that user's username and profileImage fields.

    const totalBooks = await Book.countDocuments();

    res.send({
      books,
      currentPage: page,
      totalBooks,
      totalPages: Math.ceil(totalBooks / limit),
    });
  } catch (error) {
    console.error("Error in get all books route", error);
    res.status(500).json({ message: "Internal server error" });
  }
});


// get recommended books by the logged in user
router.get("/user",protectedRoute,async(req,res)=>{
    try{
        const books=await Book.find({user:req.user._id}).sort({createdAt:-1});
        res.status(books);
    }catch(error){
        console.error("Get user books error:",error.message);
        res.status(500).json({message:"Server error"});
    }
})

router.delete("/:id", protectedRoute, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    //  “Is the currently logged-in user (req.user._id) the same person who created this book (book.user)?”
    if (book.user.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Unauthorized" });

    // delete image from cloudinary
    // cloudinary format => https://res.cloudinary.com/djgjewgfk/image/upload/vhwkdhf/qbjdgksjfkfkw.png
    if(book.image && book.image.includes("cloudinary")){
        try{
            const publicId=book.image.split("/").pop().split(".")[0];// last part of url is publicId

            await cloudinary.uploader.destroy(publicId);

        }catch(deleteError){
            console.error("Error deleting image from cloudinary",deleteError)
        }
    }

    await book.deleteOne();
    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Error deleting book", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
