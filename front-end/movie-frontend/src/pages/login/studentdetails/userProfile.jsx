import { useEffect, useState } from "react"

export default function Userprofile(){
    const [storing,Setstoring] = useState("");
    const token = localStorage.getItem("token");
    useEffect( ()=>{
        const getdata = async()=>{
            const fetching = await fetch(`http://localhost:4000/login/authuserprofile`,{
            method:"get",
            headers: {
                        "Authorization": "Bearer " + token
                    }
        });

        const data = await fetching.json();
        Setstoring(data);
        }
        getdata();
        
    },[token]);
    return(
    <>
     <h1>User Profile</h1>
     <p><b>Name:</b> {storing.userid?.name}</p>
     <p><b>Email:</b> {storing.userid?.email}</p>
     <p><b>Role:</b> {storing.userid?.role}</p>
      <p><b>Address:</b> {storing.address}</p>
      <p><b>Phonenumber:</b> {storing.phonenumber}</p>
      <p><b>Admission:</b> {storing.admisssion}</p>  
    </>
    )
}