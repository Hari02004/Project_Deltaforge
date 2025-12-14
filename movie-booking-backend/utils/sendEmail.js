
import nodemailer from "nodemailer"
export const sendEmail = async(to,subject,html)=>{
     try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "hk03012004@gmail.com",     
        pass: "ekmxfzgpbfavmfot",   
      },
    });

    await transporter.sendMail({
      from: `"Admin" <hk03012004@gmail.com>`,
      to,
      subject,
      html,
    });

    console.log("Email sent to:", to);
  } catch (err) {
    console.log("Email error:", err);
  }

}