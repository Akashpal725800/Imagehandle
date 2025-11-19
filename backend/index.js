const express=require('express')
const mongoose=require('mongoose')
const dotenv=require('dotenv')
const multer  = require('multer')
const cors = require('cors')
const ImgaeModel=require('./model/imageModel.js')
const path = require('path');
dotenv.config()
const app=express()
app.use(express.json())
app.use(cors())
app.use(express.static("uploads"))

const storage=multer.diskStorage({
    destination:function(req,file,cb){
         cb(null,"./uploads")
    },
    filename:function(req,file,cb){
        cb(null,Date.now()+'_'+file.originalname)
    }
})
const uploads=multer({storage:storage})


app.post('/single',uploads.single("image"),async(req,res)=>
{


    try {
        const{path,filename}=req.file
        const image=await ImgaeModel({path,filename})
        await image.save()
    res.send({message:"image upload sucessfull",data:image})
        
    } catch (error) {
        res.status(500).json({message:"unable to upload image"})
        
    }
}
)

app.get('/imag/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const image = await ImgaeModel.findById(id);
        if (!image) return res.status(404).json({ sms: "image not found" });

        const imagePath = path.join(__dirname, "uploads", image.filename);
        res.sendFile(imagePath); 
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});


app.get('/all-images', async (req, res) => {
    try {
        // MongoDB se saari images fetch karenge
        const images = await ImgaeModel.find(); 

        if (!images || images.length === 0) {
            return res.status(404).json({ message: "No images found" });
        }

        // Har image ke liye URL create karenge
        const host = req.protocol + '://' + req.get('host'); // http://localhost:4000
        const imagesWithUrls = images.map(img => ({
            id: img._id,
            filename: img.filename,
            url: `${host}/${img.filename}` // uploads folder ke static URL
        }));

        // Response me bhejenge
        res.status(200).json(imagesWithUrls);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
});

app.use(express.urlencoded({extended:true}))



mongoose.connect(process.env.MONGODB_URL)
    .then(() => console.log("Database is connected successfully"))
    .catch((error) => console.log("Database connection error:", error));

const PORT=process.env.PORT

app.listen(PORT,()=>
{
console.log(`server is runing on ${PORT}`)
})
