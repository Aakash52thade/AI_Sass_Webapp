

import express from 'express';
import {auth} from '../middlewares/auth.js';
import { generateArticle, generateBlogTitle, resumeReview, generateImage, removeBackground, removeImageObject,  } from '../controllers/aiController.js';
import { upload } from '../config/multer.js';

const aiRouter = express.Router();


// Remove leading slashes to avoid double slash issues
aiRouter.post('/generate-article', auth, generateArticle);
aiRouter.post('/generate-blog-title', auth, generateBlogTitle);
aiRouter.post('/generate-image', auth, generateImage);
aiRouter.post('/generate-image-background', upload.single('image'), auth, removeBackground)

aiRouter.post('/remove-image-object', upload.single('image'), auth, removeImageObject)

aiRouter.post('/resume-review', auth, upload.single('resume'), resumeReview); 
// aiRouter.post('generate-video', auth, generateVideo);

export default aiRouter;