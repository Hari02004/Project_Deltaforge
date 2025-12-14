import React, { useState } from "react";
import "./RegisterPage.css";
import { Link } from "react-router-dom";
export default function RegisterPage() {
    const [disp,Setdisp] = useState("");
    const [names,Setnames] = useState({
        name:"",
        email:"",
        password:"",
    });
    const change = (e) =>{
        const {name,value} = e.target
        Setnames(prev=>({
            ...prev,
            [name]:value
        })

        )
    }
    const handlesubmit = async (e)=>{
        e.preventDefault();
        try{
            const geted =  await fetch('http://localhost:4000/register',{
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(names)
            });
            if(geted.ok){
                console.log("Sucessfull");
            }
            const data = await geted.json();
            Setdisp(data.message);
        }catch(event){
            console.log("Error happens");
        }
    }
  return (
    <div className="register-container">
      <div className="register-card" >
        <h2 className="register-title">Register</h2>

        <form className="register-form" onSubmit={handlesubmit}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" name="name" value={names.name} placeholder="Enter your name" onChange={change}/>
          </div>

          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={names.email} placeholder="Enter your email"  onChange={change} />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={names.password}  placeholder="Create password"  onChange={change} />
          </div>

          <button className="register-btn">Register</button>
        </form>

        <p className="register-footer">
          Already have an account?
          <Link to='/' className="link">Login</Link>
        </p>
        <span style={{display:"flex",justifyContent:"center",alignItems:"center" }}> {disp}</span>
      </div>
    </div>
  );
}
