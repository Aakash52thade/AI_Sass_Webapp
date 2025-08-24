
import OpenAI from "openai";
import sql from "../config/db.js"
import {clerkClient} from "@clerk/express";
import axios from "axios";
import {v2 as cloudinary} from "cloudinary"
import FormData from 'form-data';
import { fal } from "@fal-ai/client";
import fs from 'fs';
import pdf from 'pdf-parse/lib/pdf-parse.js'
import { GoogleGenerativeAI } from "@google/generative-ai";

fal.config({ credentials: process.env.FAL_KEY });

// Configure cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Gemini (official SDK)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const AI = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
     baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
})

//Article
export const generateArticle = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {prompt, length} = req.body;
        const plan = req.plan;
        const free_usage = req.free_usage;

        if(plan !== 'premium' && free_usage >= 10){
            return res.json({success: false, message: "Limit reached Upgrade to continue."})
        }

        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({ success: false, message: 'Prompt is required' });
        }

        // Use official Gemini SDK for reliable text
        const result = await geminiModel.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }]}],
            generationConfig: { maxOutputTokens: Number(length) || 800 }
        });
        const text = result?.response?.text?.() || result?.response?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n');
        const content = (text || '').toString().trim();

        if (!content) {
            console.error('Gemini returned empty content. Raw:', JSON.stringify(result, null, 2));
            return res.status(502).json({ success: false, message: 'AI returned empty content' })
        }

        await sql` INSERT INTO creations (user_id, prompt, content, type)  
        VALUES (${userId}, ${prompt}, ${content}, 'article')`

        if(plan !== 'premium'){
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage + 1
                }
            })
        }
        res.json({success: true, content});

    } catch (error) {
        console.error('generateArticle error:', error?.response?.data || error.message);
        res.status(500).json({success: false, message: error.message})
    }
}

//Blog_Title
export const generateBlogTitle = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {prompt} = req.body;
        const plan = req.plan;
        const free_usage = req.free_usage;

        if(plan !== 'premium' && free_usage >= 10){
            return res.json({success: false, message: "Limit reached Upgrade to continue."})
        }

        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({ success: false, message: 'Prompt is required' });
        }

        const result = await geminiModel.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }]}],
            generationConfig: { maxOutputTokens: 100 }
        });
        const text = result?.response?.text?.() || result?.response?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('\n');
        const content = (text || '').toString().trim();

        if (!content) {
            console.error('Gemini returned empty content. Raw:', JSON.stringify(result, null, 2));
            return res.status(502).json({ success: false, message: 'AI returned empty content' })
        }

        await sql` INSERT INTO creations (user_id, prompt, content, type)  
        VALUES (${userId}, ${prompt}, ${content}, 'blog-title')`

        if(plan !== 'premium'){
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage + 1
                }
            })
        }
        res.json({success: true, content});

    } catch (error) {
        console.error('generateBlogTitle error:', error?.response?.data || error.message);
        res.status(500).json({success: false, message: error.message})
    }
}

//Image Generation
// In aiController.js - Fix the generateImage function
export const generateImage = async (req, res) => {
    try {
        const { userId } = req.auth();
        const { prompt, publish } = req.body;
        const plan = req.plan;

        if (plan !== 'premium') {
            return res.json({ success: false, message: "This feature is only available for premium subscriptions" });
        }

        // Add validation for prompt
        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({ success: false, message: 'Prompt is required' });
        }

        const formData = new FormData();
        formData.append('prompt', prompt);

        const response = await axios.post(
            "https://clipdrop-api.co/text-to-image/v1",
            formData,
            {
                headers: { 
                    'x-api-key': process.env.CLIPDROP_API_KEY,
                    ...formData.getHeaders()
                },
                responseType: "arraybuffer"
            }
        );

        const base64Image = `data:image/png;base64,${Buffer.from(response.data, 'binary').toString('base64')}`;

        const { secure_url } = await cloudinary.uploader.upload(base64Image);

        await sql`INSERT INTO creations (user_id, prompt, content, type, publish)
                   VALUES (${userId}, ${prompt}, ${secure_url}, 'image', ${publish ?? false})`;

        res.json({ success: true, content: secure_url });

    } catch (error) {
        console.error('generateImage error:', error?.response?.data || error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};


//Text to Video Generation
export const generateVideo = async (req, res) => {
    try {
        const {userId} = req.auth();
        const {prompt, publish} = req.body;
        const plan = req.plan;
        
        // Temporarily allow all users for testing - remove this later
        // if (plan !== 'premium') {
        //     return res.json({ 
        //         success: false, 
        //         message: "This feature is only available for premium subscriptions" 
        //     });
        // }

        //2nd call fal.ai with pika v2 turbo model
        const result = await fal.subscribe("fal-ai/pika/v2/turbo/text-to-video", {
            input: {
                prompt,
                aspect_ratio: "16:9",
                resolution: "720p",
                duration: 4
            },
            logs: true
        });

        //3 extract video url
        const videoUrl = result?.data?.video?.url || result?.video?.url;
        if(!videoUrl){
            throw new Error("video generation failed. No URL returned");
        }

        //4 save in db - Fixed column name to match database schema
        await sql`
            INSERT INTO creations (user_id, prompt, content, type, publish)
            VALUES (${userId}, ${prompt}, ${videoUrl}, 'video', ${publish ?? false})
        `;

        res.json({success: true, content: videoUrl});

    } catch (error) {
         console.error(error);
        res.json({ success: false, message: error.message });
    }
}


//remove background 
export const removeBackground = async (req, res) => {
    try {
        const { userId } = req.auth();
        const image = req.file; //we wnat image because we will remove it;
        const plan = req.plan;

        if (plan !== 'premium') {
            return res.json({ success: false, message: "This feature is only available for premium subscriptions" });
        }

      //we will remove the background using cloudinary
      const {secure_url} = await cloudinary.uploader.upload(image.path, {
        transformation : [        //Cloudinary has a prebuilt AI feature for background removal.
            {                     //  You don’t have to build your own ML model — they already provide 
                                  //it as part of their image transformations API.
              effect: 'background_removal',
              background_removal: 'remove_the_background'
            }
        ]
    })
       

        await sql`INSERT INTO creations (user_id, prompt, content, type)
                   VALUES (${userId}, 'Remove background from imgae' , ${secure_url}, 'image')`;

        res.json({ success: true, content: secure_url });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


//Remove Object from Image
export const removeImageObject = async (req, res) => {
    try {
        const { userId } = req.auth();
        const {object} = req.body;
        const image = req.file;
        const plan = req.plan
        

        if (plan !== 'premium') {
            return res.json({ success: false, message: "This feature is only available for premium subscriptions" });
        }

      //we will remove the background using cloudinary
      const {public_id} = await cloudinary.uploader.upload(image.path)

      const imageUrl = cloudinary.url(public_id, {
        transformation: [{effect: `gen_remove:${object}`}],
        resource_type: 'image'
      })
       

        await sql`INSERT INTO creations (user_id, prompt, content, type)
                   VALUES (${userId}, ${`Removed ${object} from image`} , ${imageUrl}, 'image')`;

        res.json({ success: true, content: imageUrl });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


//resume review 
//resume review 
export const resumeReview = async (req, res) => {
    try {
         const {userId} = req.auth();
         const resume = req.file;
         const plan = req.plan;

         console.log('Resume file received:', !!resume); // Debug log
         console.log('File details:', resume ? { name: resume.originalname, size: resume.size, type: resume.mimetype } : 'No file'); // Debug log

        if (!resume) {
            return res.status(400).json({ success: false, message: 'No resume file provided' });
        }

        if (plan !== 'premium') {
            return res.json({ success: false, message: "This feature is only available for premium subscriptions" });
        }

       //check the file size;
       if(resume.size > 5 * 1024 * 1024){ //if the size is larger than 5MB
         return res.json({success: false, message: "Resume file size exceeds allowed size (5MB)."})
       }

       //IF FILE SIZE IS GRETER THAN 5 MB THEN WE CONVERT IT INTO DATA BUFFER
       const dataBuffer = fs.readFileSync(resume.path)
       //now we extract the text of pdf file so we install pdf.parse package;
       const pdfData = await pdf(dataBuffer);

       console.log('PDF text extracted, length:', pdfData.text?.length || 0); // Debug log

       const prompt = `review the following resume and provide constructive feedback on its strength, 
          weaknesses, and areas for improvment. Resume Content:\n\n${pdfData.text}`

        const response = await AI.chat.completions.create({
            model: "gemini-2.0-flash-exp",
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.7,
            max_tokens: 1000,
        });
        
        const rawReview = response?.choices?.[0]?.message?.content
        const content = Array.isArray(rawReview)
          ? rawReview.map((p) => (typeof p === 'string' ? p : (p?.text ?? ''))).join('\n')
          : (rawReview ?? '').toString().trim();

        console.log('AI response length:', content?.length || 0); // Debug log

        await sql`INSERT INTO creations (user_id, prompt, content, type)
                   VALUES (${userId}, 'Review the uploaded resume', ${content}, 'resume-review')`;

        res.json({ success: true, content });

    } catch (error) {
        console.error('resumeReview error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};


