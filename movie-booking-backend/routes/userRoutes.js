import express from "express";

import { register, login, getprofile } from "../controllers/authControllers.js";
import { authorise } from "../middleware/authorise.js";
import { getcontroller, userUpdate, certicateDisplay } from "../getting/getcontroller.js";

import { home } from "../controllers/home.js";
import uploads from "../config/multer.js";

import { adminonly } from "../middleware/adminonly.js";
import { verifyauthorize } from "../middleware/verifyauthorize.js";

import { userprofile } from "../authorized/userprofile.js";

import { allroute, ask, Summarize, quiz, getfiles,chatHistory } from "../Rag/allroute.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.post("/login/home", authorise, uploads.single("certificate"), home);

router.get("/user/profile", authorise, getprofile);

router.post("/upload", authorise, uploads.single("file"), allroute);
router.post("/ask", authorise, ask);
router.get("/quiz/:id", authorise, quiz);
router.get("/files", authorise, getfiles);
router.get("/chat/history/:id",authorise,chatHistory)
router.post("/summary",authorise,Summarize)
router.get("/user", authorise, adminonly, getcontroller);
router.put("/user/status/:id", authorise, adminonly, userUpdate);
router.get("/certificate/:certificate", authorise, adminonly, certicateDisplay);

router.get("/auth/userprofile", authorise, verifyauthorize, userprofile);

export default router;
