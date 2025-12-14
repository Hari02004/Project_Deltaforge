export const verifyauthorize= async(req,res,next)=>{
    const checkRole = req.user.role;
    if(!checkRole==="authorized"){
        return res.status(400).json({message:"You are not the authorized userplease wait "});
    }
    next();
} 