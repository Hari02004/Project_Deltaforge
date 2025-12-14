export const adminonly = async(req,res,next)=>{
    const checkRole = req.user.role;
    if(!checkRole=="admin"){
        return res.status(400).json({message:"You are not the admin"});
    }
    next();
}