import { useEffect, useState } from "react";
import {useNavigate} from "react-router-dom";
export default function Admindashboard() {
  const navigate = useNavigate(); 
    const [storing, Setstoring] = useState([]);
    const [status,Setstatus] = useState("all");
    const token = localStorage.getItem("token");
        const getData = async (userstatus) => {
            try {
                

                const res = await fetch(`http://localhost:4000/user?status=${userstatus}`, {
                    method: "GET",
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                });

                if (!res.ok) {
                    const errorText = await res.text();
                    console.log("Backend error:", errorText);
                    return;
                }

                const data = await res.json();
                Setstoring(data);

            } catch (error) {
                console.log("Error:", error);
            }
        };
        useEffect(()=>{
            getData(status);
        },[status]);
        const updateStatus = async(userid,updatedstatus)=>{
          try{
              const data = await fetch(`http://localhost:4000/user/status/${userid}`,
                {
                    method:"put",
                    headers:{
                        "content-Type":"application/json",
                        "Authorization": "Bearer " + token
                    },
                    body : JSON.stringify({status:updatedstatus})
                }
            )
            if(data.ok){
              console.log("works well");
            }
            getData(status);
          }catch(e){
            console.log("Error in update status")
          }
            
        }
        const openCertificate = async(certificate)=>{
            window.open(
              `http://localhost:4000/certificate/${certificate}?token=${token}`,
              "_blank"
            );
        }
        const handlelogout = ()=>{
          localStorage.removeItem(token);
          navigate("/");
        }
    return (
        <>
        <h1>Admin dashboard</h1>
         <div style={{ marginBottom: "20px", display:"flex",gap:"10px" }}>
            <button onClick={() => Setstatus("all")}>All</button>
            <button onClick={() => Setstatus("pending")}>Pending</button>
            <button onClick={() => Setstatus("accepted")}>Approved</button>
            <button onClick={() => Setstatus("rejected")}>Rejected</button>
          </div>
      <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: "100px"
        }}
      >
       {storing.map((item, i) => (
        <div 
          key={i} 
          style={{
            border: "2px solid #ffd5d5ff",
            borderRadius: "10px",
            padding: "20px",
            marginBottom: "15px",
            width: "350px",
            backgroundColor: "#bebabaff",
            boxShadow: "0 3px 7px rgba(0,0,0,0.15)"
          }}
        >
        <h3>{item.userid?.name}</h3>
          <p>Email: {item.userid?.email}</p>
          <p>Status: <b>{item.status}</b></p>
          <button
            style={{
              backgroundColor: "#007bff",
              color: "white",
              padding: "8px 12px",
              border: "none",
              borderRadius: "5px",
              marginRight: "10px",
              cursor: "pointer"
            }}
            onClick={() => openCertificate(item.certificate)}
          >
            View Certificate
          </button>

          { (item.status=="rejected"|| item.status=="pending") && (
            <>
              <button
                style={{
                  backgroundColor: "green",
                  color: "white",
                  padding: "8px 12px",
                  border: "none",
                  borderRadius: "5px",
                  marginRight: "10px",
                  cursor: "pointer"
                }}
                onClick={() => updateStatus(item._id, "accepted")}
              >
                Approve
              </button>
              <button
                style={{
                  backgroundColor: "red",
                  color: "white",
                  padding: "8px 12px",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer"
                }}
                onClick={() => updateStatus(item._id, "rejected")}
              >
                Reject
              </button>
            </> 

          )}
        </div>
        
      ))}
      
      </div>
        <button type="submit" style={{
                  backgroundColor: "red",
                  color: "white",
                  padding: "8px 12px",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer"
                }} onClick={handlelogout}>logout</button>
              </>
          );
      }
