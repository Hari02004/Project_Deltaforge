import { useState } from "react";
import "./home.css"
import {useNavigate} from "react-router-dom";
function User(){
  const navigate = useNavigate();
    const [saving,Setsaving] = useState({
        phonenumber:"",
        address:"",
        admission:"",
        certificate:null
    })
    const [setting,Setsetting] = useState(null);
    function handlechange(e){
        const {name,value,files} = e.target;
        if(name==="certificate"){
            Setsaving({...saving,certificate:files[0]});
            return;
        }
            Setsaving({...saving,[name]:value});
    }
    async function handlesubmit(e){
        e.preventDefault();
        const data1 = new FormData();
        data1.append("phonenumber",saving.phonenumber);
        data1.append("address",saving.address);
        data1.append("admission",saving.admission);
        data1.append("certificate",saving.certificate);
    try{
       const data = await fetch("http://localhost:4000/login/home", {
    method: "POST",
    headers: {
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
    },
    body: data1,
});
 if (!data.ok) {
        const text = await data.text();
        console.log("Backend error:", text);
        alert("Failed: " + text);
        navigate("/")
        return;
      }
       const json = await data.json();
       Setsetting(json);
       if(json.message=="Thankyou"){
        navigate("/thankyou")
       }
    }catch(e){
        console.log("Message",setting);
    }
    }
    
    return (
    <div className="user-container">
      <h2>User Details Form</h2>

      <form className="user-form" onSubmit={handlesubmit} >
        <label>Phone Number</label>
        <input
          type="number"
          name="phonenumber"
          value = {saving.phonenumber}
          onChange={handlechange}
          placeholder="Enter phone number"
          required
        />

        <label>Address</label>
        <textarea
          name="address"
          placeholder="Enter your address"
          value = {saving.address}
          onChange={handlechange}
          required
        />

        <label>Admission Number</label>
        <input
          type="number"
          name="admission"
          value = {saving.admission}
          onChange={handlechange}
          placeholder="Enter admission number"
          required
        />

        <label>Upload Certificate</label>
        <input
          type="file"
          name="certificate"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handlechange}
          required
        />
        <button type="submit" >Submit</button>
      </form>
    </div>
  );
};

export default User;
