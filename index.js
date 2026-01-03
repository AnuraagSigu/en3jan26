const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());


app.post("/save", (req, res)=>{
	let con = new MongoClient(process.env.MONGO_URL);
	let db = con.db(process.env.DB_NAME);
	let coll = db.collection("student");
	let doc = {"name": req.body.name, "phone":req.body.phone, "query":req.body.query};
	coll.insertOne(doc)
	.then(response=>{

		//Create Transporter Object
		let transporter = nodemailer.createTransport({
			service: 'gmail',
			auth: {
				user: process.env.EMAIL_USER, 
				pass: process.env.EMAIL_PASS
			}

		});

		//Mail Options
		let mailOptions = {
			from:process.env.EMAIL_USER,
			to:process.env.EMAIL_TO,
			subject:'Enquiry from ' + req.body.name,
			text: "Phone Number = "+ req.body.phone + "\n" + "Query = " + req.body.query
		};

		//Send email
		transporter.sendMail(mailOptions, (error, info)=>{
			if(error) 
			{
				console.log(error);
				return res.status(500).json(error);
			}
			return res.status(200).json("mail send");
		});
	})
	.catch(error=>{
		res.send(error)
	});

})


app.listen(9000,()=>{console.log("Ready to serve @9000");})