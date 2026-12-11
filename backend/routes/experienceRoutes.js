const express=require("express");
const router=express.Router();
const {verifyFirebaseToken}=require("../middleware/authMiddleware")

const {
    createExperience,
    getExperiences,
    getExperienceById,
    updateExperience,
    deleteExperience
}=require("../controllers/experienceController");

router.use(verifyFirebaseToken);

router.post("/",createExperience)
router.get("/",getExperiences);
router.get("/:id",getExperienceById)
router.put("/:id",updateExperience);
router.delete("/:id",deleteExperience);

module.exports=router;