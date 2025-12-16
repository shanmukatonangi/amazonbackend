const express= require('express');
const app = express();
const mongoose = require('mongoose');



app.use(express.json());
main().catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb+srv://ecom:ecom@cluster0.c8m63aj.mongodb.net/amazonecommerce');
}



const productSchema= new mongoose.Schema(
    {
        name:{type:String,required:true,min:3,max:100},
        price:{type:Number,required:true,min:0},
        category:{type:String},
        stockCount:{type:Number},
        brand:{type:String},
        description:{type:String,max:1000},
        ratings:{type:Number,min:0,max:5,default:0},
        images:{type:String}
        
    }
)

const Product=mongoose.model('Product',productSchema)

const userSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        min:3
    },
    email:{
        type:String,
        required:true,
        unique:true,
        min:7
    },
    password:{
        type:String,
        required:true,
        min:6
    },
    cart:[
        {productid:mongoose.Schema.Types.ObjectId,quantity:Number}
    ]
})
const User=mongoose.model('User',userSchema);

//localhost:8787/users/register
app.post("/users/register",async(req,res)=>{
    try {
        const newuser=await new User(req.body).save();// await User.create(req.body)
        res.send(newuser);
        
    } catch (error) {
        console.log(error);
    }
})

app.post("/users/login",async(req,res)=>{
    try{
        const {email,password}=req.body;

        const user=await User.findOne({email:email})
        if(!user){
            res.status(404).send("User not found");
            return;
        }else{
            if(user.password !== password){
                res.send("Invalid password");
                return;
            }else{
                res.send("Login successful");
            }
        }


    } catch(err){
        console.log(err);

    }
})

app.patch("/cart/add",async(req,res)=>{
    let user=await User.findById(req.body.userid);

    let item = user.cart.find(item=>item.productid==req.body.productid);
    if(item){
        item.quantity+=1;
    }else{
        user.cart.push({productid:req.body.productid,quantity:1});
    }
    await user.save();
    res.send(user);

})

app.get("/cartitems/:userid",async(req,res)=>{
    let user=await User.findById(req.params.userid);
//  let cartitems= user.cart.map((item)=> Product.findById(item.productid));
let cartitems=[];
for(let item of user.cart){
    let product=await Product.findById(item.productid);
    cartitems.push({product,quantity:item.quantity});
}

    res.send(cartitems);
})


app.post("/products",async(req,res)=>{
    try {
        const newaddedproduct=await new Product(req.body).save();// await Product.create(req.body)
        res.send(newaddedproduct);
    } catch (error) {
        console.log(error);
    }

})

app.get("/products",async(req,res)=>{
    try{
        const products=await Product.find();
        res.send(products);
    }
    catch(error){
        console.log(error);
    }
})




app.patch("/products/:name",async(req,res)=>{
    try {
        const updatedproduct=await Product.updateOne({name:req.params.name},{$set:req.body});
        res.send(updatedproduct);
        
    } catch (error) {
        
    }
})

app.put("/products/:name",async(req,res)=>{ 
    try {
        const replacedproduct=await Product.replaceOne({name:req.params.name},req.body);
        res.send(replacedproduct);
    } catch (error) {
        console.log(error);
    }
})


//localhost:8787/products/search?keyword=samsung
app.get("/product/search",async(req,res)=>{
    try {
        const keyword=req.query.keyword;//samsung //SAMSUNG
       const products=await Product.find({
        $or:[
            {name:{$regex:keyword,$options:"i"}},
            {category:{$regex:keyword,$options:"i"}},
            {brand:{$regex:keyword,$options:"i"}}
        ]
       });
       res.send(products);


        
    } catch (error) {
        console.log(error);
    }

})




app.listen(8787,()=>{
    console.log("Server is running on port 8787");
})