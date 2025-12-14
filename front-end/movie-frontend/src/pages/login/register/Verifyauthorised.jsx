import { Navigate } from "react-router-dom";

export default function AdminProtected({children}){
    const role = localStorage.getItem("role");
    if(role!="authorized"){
        return <Navigate to="/" replace/>
    }
    return children;
}